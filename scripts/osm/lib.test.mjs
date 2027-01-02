// Run: node --test scripts/osm/lib.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  assemblePath, clusterByName, decodePolyline, encodePolyline, findPlace, haversine, inferStops, isStreetName, matchStrength,
  mergeInRow, nameKey, pairDirections, passes, placeInOrder, placeStops, routeThroughMembers,
} from './lib.mjs';
import { checkV5, isGenericStopName, isOtherServiceStop, readLegacyRoutes } from './build.mjs';
import { withoutPersonalFields } from './fetch.mjs';
import { findRide } from './report.mjs';

// A small grid near Cebu: node n sits at x hundred metres east, y hundred metres north.
const at = (x, y = 0) => ({ lat: 10.3 + (y * 100) / 111_195, lon: 123.9 + (x * 100) / (111_195 * Math.cos((10.3 * Math.PI) / 180)) });
const way = (id, nodes, tags = {}) => ({ id, tags, nodes: nodes.map((n) => n[0]), geometry: nodes.map((n) => at(n[1], n[2])) });
const ids = (line) => line.points.map((p) => p.id);
const near = (actual, expected, slack = 1) => assert.ok(Math.abs(actual - expected) <= slack, `${actual} is not close to ${expected}`);

test('joins ways that are stored in reverse', () => {
  const line = assemblePath([way(1, [[2, 1], [1, 0]]), way(2, [[2, 1], [3, 2]]), way(3, [[4, 3], [3, 2]])]);
  assert.deepEqual(ids(line), [1, 2, 3, 4]);
  assert.equal(line.gaps.length, 0);
  near(line.ridden, 300);
});

test('reports a gap and leaves it out of the distance', () => {
  const line = assemblePath([way(1, [[1, 0], [2, 1]]), way(2, [[3, 3], [4, 4]])]);
  assert.equal(line.gaps.length, 1);
  near(line.gaps[0].metres, 200);
  near(line.ridden, 200);
});

test('rides only the needed part of a roundabout, in its direction', () => {
  const circle = way(2, [[2, 1, 0], [5, 2, -1], [3, 3, 0], [6, 2, 1], [2, 1, 0]], { junction: 'roundabout' });
  const out = assemblePath([way(1, [[1, 0], [2, 1]]), circle, way(3, [[3, 3], [4, 4]])]);
  assert.deepEqual(ids(out), [1, 2, 5, 3, 4]);
  const back = assemblePath([way(3, [[3, 3], [4, 4]]), circle, way(1, [[1, 0], [2, 1]])]);
  assert.deepEqual(ids(back), [4, 3, 6, 2, 1]);
});

test('counts metres ridden against a one-way tag', () => {
  const line = assemblePath([way(1, [[1, 0], [2, 1]]), way(2, [[3, 2], [2, 1]], { oneway: 'yes' })]);
  near(line.againstOneway, 100);
});

test('a two-way member list gives different streets for each direction', () => {
  const ways = [
    way(1, [[1, 0], [2, 1]]),
    way(2, [[2, 1], [3, 2, 1], [4, 3]], { oneway: 'yes' }),
    way(3, [[4, 3], [5, 2, -1], [2, 1]], { oneway: 'yes' }),
  ];
  assert.deepEqual(ids(routeThroughMembers(ways, [1, 4])), [1, 2, 3, 4]);
  assert.deepEqual(ids(routeThroughMembers(ways, [4, 1])), [4, 5, 2, 1]);
});

test('a two-way member list never invents a missing return road', () => {
  assert.equal(routeThroughMembers([way(1, [[1, 0], [2, 1]], { oneway: 'yes' })], [2, 1]), null);
});

test('a hole in a two-way member list is crossed only between loose ends, and reported', () => {
  const ways = [way(1, [[1, 0], [2, 1]]), way(2, [[3, 3], [4, 4]])];
  const line = routeThroughMembers(ways, [1, 4]);
  near(line.gaps[0].metres, 200);
  near(line.ridden, 200);
  assert.equal(routeThroughMembers(ways, [1, 4], { maxGap: 150 }), null);
});

test('stops on a road used twice are placed in riding order', () => {
  const out = assemblePath([way(1, [[1, 0], [2, 10]]), way(2, [[2, 10], [3, 10, 5], [4, 0, 5]]), way(3, [[4, 0, 5], [1, 0]]), way(1, [[1, 0], [2, 10]])]);
  const stop = at(5);
  assert.equal(passes(out.points, stop).length, 2);
  const placed = placeInOrder(out.points, [at(2), at(5, 5), stop]);
  near(placed[0].along, 200);
  near(placed[1].along, 2000);
  near(placed[2].along, 3500);
});

test('distances never decrease; a stop listed out of order is moved and named', () => {
  const line = assemblePath([way(1, [[1, 0], [2, 10]])]);
  const stops = [{ name: 'A', ...at(1) }, { name: 'C', ...at(7) }, { name: 'B', ...at(4) }, { name: 'D', ...at(9) }];
  assert.equal(placeInOrder(line.points, stops), null);
  const { placed, moved } = placeStops(line.points, stops);
  assert.deepEqual(placed.map((p) => p.place.name), ['A', 'B', 'C', 'D']);
  assert.equal(moved.length, 1);
});

test('names: spelling, short forms and acronyms match; different places do not', () => {
  assert.equal(nameKey('SM J MALL'), nameKey('SM J Mall'));
  assert.equal(nameKey('Legaspi St'), nameKey('Legazpi Street'));
  assert.equal(nameKey('MJ Cuenco Ave'), nameKey('M. J. Cuenco Avenue'));
  assert.equal(matchStrength('University of San Carlos Main Campus', 'USC Main'), 2);
  assert.equal(matchStrength('Gaisano Grand Mall', 'Gaisano Grand Mall Mandaue'), 1);
  assert.equal(matchStrength('Mandaue City Hall', 'Mandaue City Hall of Justice'), 0);
  assert.equal(matchStrength('University of Cebu', 'UP Cebu'), 0);
  assert.equal(matchStrength('Cebu City Hall', 'Mandaue City Hall'), 0);
  assert.equal(matchStrength('Punta Princesa', 'Punta Princesa Elementary School'), 0);
});

test('a place is matched only when it is certain', () => {
  const place = (name, x, osmId, isStop = false) => ({ name, ...at(x), osmType: 'node', osmId, isStop });
  assert.equal(findPlace('Sudlon Hall', [place('Sudlon Hall', 0, 1), place('Sudlon Hall', 1, 2, true)], 150).place.osmId, 2);
  assert.match(findPlace('Sudlon Hall', [place('Sudlon Hall', 0, 1), place('Sudlon Hall', 5, 2)], 150).reason, /ambiguous/);
  assert.match(findPlace('Unknown Place', [place('Sudlon Hall', 0, 1)], 150).reason, /no strong/);
  assert.match(findPlace('Leon Kilat St', [place('Leon Kilat St', 0, 1)], 150).reason, /street/);
  const branches = [place('Savemore', 0, 1), place('Savemore', 50, 2)];
  assert.match(findPlace('Savemore', [branches[0]], 150, branches).reason, /several places/);
  assert.ok(isStreetName('Legazpi Exit'));
});

test('stops merge by name and distance together', () => {
  const stop = (name, x, osmId) => ({ name, ...at(x), osmId });
  const clusters = clusterByName([stop('Mabini', 0, 1), stop('MABINI', 1, 2), stop('Mabini', 9, 3), stop('Colon', 0, 4)], 150);
  assert.deepEqual(clusters.map((c) => c.items.map((i) => i.osmId)), [[1, 2], [3], [4]]);
});

test('pairs directions into variants, even with identical from/to tags', () => {
  const rel = (id, name, a, b, from, to) => ({ id, name, start: at(a), end: at(b), from, to });
  const groups = pairDirections([
    rel(1, 'T-SM', 0, 50, 'T', 'SM'), rel(2, 'T-Parkmall', 0, 80, 'T', 'P'),
    rel(3, 'T-Parkmall', 80, 0, 'T', 'P'), rel(4, 'T-SM', 50, 0, 'SM', 'T'), rel(5, 'T-Far', 0, 200, 'T', 'F'),
  ], 1000);
  assert.deepEqual(groups.map((g) => g.map((r) => r.id)).sort(), [[1, 4], [2, 3], [5]]);
});

test('two relations that run the same way are not a pair', () => {
  const same = { name: 'A-B', start: at(0), end: at(50) };
  assert.equal(pairDirections([{ ...same }, { ...same }], 1000).length, 2);
});

test('polyline: known example and round trip', () => {
  assert.equal(encodePolyline([{ lat: 38.5, lon: -120.2 }, { lat: 40.7, lon: -120.95 }, { lat: 43.252, lon: -126.453 }]), '_p~iF~ps|U_ulLnnqC_mqNvxq`@');
  const [point] = decodePolyline(encodePolyline([at(3, 4)]));
  assert.ok(haversine(point, at(3, 4)) < 1);
});

test('knows the right-hand side from the direction of travel', () => {
  const east = [at(0), at(10)];
  const south = at(5, -0.05); // 5 m to the south
  assert.equal(passes(east, south)[0].right, true);
  assert.equal(passes([...east].reverse(), south)[0].right, false);
  assert.equal(passes([at(0, 0), at(0, 10)], at(0.05, 5))[0].right, true); // north, stop to the east
});

const mapped = (osmId, x, y) => ({ name: `Stop ${osmId}`, osmId, ...at(x, y) });
const infer = (ways, stops, roads = ways) => inferStops(assemblePath(ways), stops, roads, { maxOffset: 15 }).map((p) => p.place.osmId);

test('infers stops on the right-hand curb only, in riding order', () => {
  const road = [way(1, [[1, 0], [2, 10]])];
  const stops = [mapped(11, 7, -0.06), mapped(12, 3, -0.06), mapped(13, 5, 0.06), mapped(14, 6, -0.3)];
  assert.deepEqual(infer(road, stops), [12, 11]);
  assert.deepEqual(infer([way(2, [[2, 10], [1, 0]])], stops), [13]);
});

test('a stop drawn on the road counts only when the road is one-way', () => {
  assert.deepEqual(infer([way(1, [[1, 0], [2, 10]])], [mapped(11, 5, 0)]), []);
  assert.deepEqual(infer([way(1, [[1, 0], [2, 10]], { oneway: 'yes' })], [mapped(11, 5, 0)]), [11]);
});

test('does not infer stops of a side street or beside a gap', () => {
  const path = [way(1, [[1, 0], [2, 10]])];
  const side = way(9, [[8, 5, -0.1], [9, 5, -5]]);
  assert.deepEqual(infer(path, [mapped(11, 5, -0.12)], [...path, side]), []);
  assert.deepEqual(infer([way(1, [[1, 0], [2, 1]]), way(2, [[3, 5], [4, 6]])], [mapped(11, 3, -0.05)]), []);
});

test('knows which road the path is on, and that a gap has none', () => {
  const line = assemblePath([way(7, [[1, 0], [2, 1]]), way(8, [[3, 3], [4, 4]])]);
  assert.deepEqual(line.roadIds.slice(1), [7, null, 8]);
});

test('merges a stop listed twice in a row, but not a later repeat', () => {
  const visit = (name, osmId, x, offset = 5) => ({ place: { name, osmId, ...at(x) }, offset });
  const { kept, dropped } = mergeInRow([visit('A', 1, 0), visit('A', 2, 1), visit('B', 3, 5), visit('A', 4, 9)], 15);
  assert.deepEqual(kept.map((k) => k.place.osmId), [1, 3, 4]);
  assert.equal(dropped[0].dropped.osmId, 2);
  assert.equal(dropped[0].metres, 100);
  const second = mergeInRow([visit('A', 1, 0, 60), visit('A', 2, 1)], 15);
  assert.deepEqual(second.kept.map((k) => k.place.osmId), [2]);
});

test('takes the known wrong start out of an old list, and refuses a list it does not expect', () => {
  const source = (stops) => ({ routes: [{ route_code: 'X', route_name: 'A - B', stops }] });
  const decisions = { routeCodeFixes: {}, legacyListFixes: { X: { dropFirst: 1, expect: ['Wrong'] } } };
  assert.deepEqual(readLegacyRoutes(source(['Wrong', 'A', 'B']), decisions)[0].stops, ['A', 'B']);
  assert.throws(() => readLegacyRoutes(source(['Other', 'A', 'B']), decisions));
});

test('saved OSM data has no contributor fields', () => {
  const text = withoutPersonalFields(JSON.stringify({ elements: [{ type: 'node', id: 1, version: 2, timestamp: 't', user: 'u', uid: 3, changeset: 4, tags: { user: 'kept' } }] }));
  assert.deepEqual(JSON.parse(text).elements, [{ type: 'node', id: 1, version: 2, timestamp: 't', tags: { user: 'kept' } }]);
});

test('BRT, coach and nameless stops are not jeepney stops', () => {
  assert.ok(isOtherServiceStop({ name: 'CNU BRT Station' }));
  assert.ok(isOtherServiceStop({ name: 'Umapad', operator: 'Ceres Liner' }));
  assert.ok(!isOtherServiceStop({ name: 'CIT', network: 'LTFRB Region VII' }));
  assert.ok(isGenericStopName('Jeepney Stop'));
  assert.ok(!isGenericStopName('Tamiya Terminal'));
});

test('a ride must go in stop order', () => {
  const stops = ['A', 'B', 'A', 'C'].map((name, i) => ({ name, i }));
  const is = (n) => (s) => s.name === n;
  assert.equal(findRide(stops, is('A'), is('C')).from.i, 2);
  assert.equal(findRide(stops, is('C'), is('A')), null);
});

test('the build does not change the V5 migration that has already run', () => {
  assert.throws(() => checkV5('old\n', 'new\n', false), /new migration/);
  checkV5('same\r\n', 'same\n', false); // only the line ends differ
  checkV5('old\n', 'new\n', true);
  checkV5(null, 'new\n', false);
});
