// Checks the generated files. Exits with an error if anything is wrong.
//   node scripts/osm/validate.mjs
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { LIMITS, ROOT, buildData, isGenericStopName, isOtherServiceStop, readLegacyRoutes, toOutput } from './build.mjs';
import { PERSONAL_FIELDS } from './fetch.mjs';
import { decodePolyline, haversine, lineLength, nameKey, passes } from './lib.mjs';
import { renderSql } from './sql.mjs';

const read = (file) => readFile(path.join(ROOT, file), 'utf8');
const output = JSON.parse(await read('data/generated/route-data.json'));
const sql = await read('backend/src/main/resources/db/migration/V5__route_data.sql');
const report = await read('docs/route-data-report.md');
const decisions = JSON.parse(await read('scripts/osm/decisions.json'));
const legacySource = JSON.parse(await read('data/legacy/routes.json'));
const legacy = readLegacyRoutes(legacySource, decisions);
const info = JSON.parse(await read('data/osm/fetch-info.json'));
const rawText = { routes: await read('data/osm/raw/routes.json'), places: await read('data/osm/raw/places.json') };
const raw = JSON.parse(rawText.routes);
const places = JSON.parse(rawText.places);

const AREA = { south: 10.2, north: 10.5, west: 123.75, east: 124.08 };
const inArea = (p) => p.lat >= AREA.south && p.lat <= AREA.north && p.lon >= AREA.west && p.lon <= AREA.east;
const { stops, directions } = output;
const versions = new Map(raw.elements.filter((e) => e.type === 'relation').map((e) => [`relation/${e.id} v${e.version}`, e]));
const byKey = new Map(stops.map((s) => [s.key, s]));
const results = [];

function check(name, items, isWrong) {
  const wrong = items.filter(isWrong);
  results.push({ name, checked: items.length, wrong: wrong.length, sample: wrong.slice(0, 3).map((w) => JSON.stringify(w).slice(0, 160)) });
}
const repeated = (items, key) => {
  const seen = new Set();
  return items.filter((i) => seen.has(key(i)) || !seen.add(key(i)));
};
const variantKey = (d) => `${d.routeCode}|${d.variantName}`;
const variants = [...new Set(directions.map(variantKey))].map((k) => directions.filter((d) => variantKey(d) === k));

check('raw files hold no contributor data', [...raw.elements, ...places.elements], (e) => PERSONAL_FIELDS.some((f) => f in e));
check('raw files match their checksums', ['routes', 'places'], (n) => createHash('sha256').update(rawText[n]).digest('hex') !== info[n].sha256 || Buffer.byteLength(rawText[n]) !== info[n].bytes);

const codes = legacy.map((r) => r.code);
check('all 53 codes present', codes, (c) => !directions.some((d) => d.routeCode === c));
check('no code outside the 53', directions, (d) => !codes.includes(d.routeCode));
check('code + variant + direction is unique', directions, (d) => repeated(directions, (x) => `${variantKey(x)}|${x.direction}`).includes(d));
check('variant, from and to are never empty', directions, (d) => !d.variantName?.trim() || !d.fromName?.trim() || !d.toName?.trim());
check('allowed values', directions, (d) => !['outbound', 'inbound', 'loop'].includes(d.direction) || !['needs_review', 'imported'].includes(d.reviewStatus) || !['osm', 'legacy'].includes(d.source));
check('never marked as verified', directions, (d) => d.lastVerifiedAt !== null || d.reviewStatus === 'verified');
check('stop order is 1, 2, 3, ...', directions, (d) => d.stops.length < 2 || d.stops.some((s, i) => s.order !== i + 1));
check('stops exist', directions.flatMap((d) => d.stops), (s) => !byKey.has(s.stopKey));
check('no stop name twice in a row', directions, (d) => d.stops.some((s, i) => i && nameKey(byKey.get(s.stopKey).name) === nameKey(byKey.get(d.stops[i - 1].stopKey).name)));
check('distances never decrease', directions, (d) => d.stops.some((s, i) => i && s.distanceFromStartM < d.stops[i - 1].distanceFromStartM));
check('last stop is within the total distance', directions, (d) => d.distanceM !== null && d.stops.at(-1).distanceFromStartM > d.distanceM);
check('stop distances exist only with a total distance', directions, (d) => d.stops.some((s) => (s.distanceFromStartM === null) !== (d.distanceM === null)));
check('saved path is as long as the saved distance (1%)', directions.filter((d) => d.distanceM), (d) => Math.abs(lineLength(decodePolyline(d.path)) - d.distanceM) > Math.max(60, d.distanceM * 0.01));
check('saved path has no jump over 1 km', directions.filter((d) => d.path), (d) => decodePolyline(d.path).some((p, i, all) => i && haversine(all[i - 1], p) > 1000));
check('stops are near their path (300 m)', directions.filter((d) => d.path).flatMap((d) => d.stops.map((s) => ({ d, s }))), ({ d, s }) => {
  const stop = byKey.get(s.stopKey);
  return Math.min(...passes(decodePolyline(d.path), { lat: stop.latitude, lon: stop.longitude }).map((p) => p.offset)) > 300;
});
check('paths are in Metro Cebu', directions.filter((d) => d.path), (d) => !decodePolyline(d.path).every(inArea));
check('OSM stops have a position in Metro Cebu', stops.filter((s) => s.source === 'osm'), (s) => !inArea({ lat: s.latitude, lon: s.longitude }) || !s.osmId || !s.osmType);
check('legacy stops have no position', stops.filter((s) => s.source === 'legacy'), (s) => s.latitude !== null || s.longitude !== null || s.osmId !== null);

const elements = new Map([...places.elements, ...raw.elements].map((e) => [`${e.type}/${e.id}`, e]));
const oldNames = new Set(legacy.flatMap((r) => r.stops));
check('every OSM stop name and position comes from the raw files', stops.filter((s) => s.source === 'osm'), (s) => {
  const e = elements.get(`${s.osmType}/${s.osmId}`);
  const position = e && (e.lat !== undefined ? e : e.center);
  return !position || position.lat !== s.latitude || position.lon !== s.longitude || ![...elements.values()].some((x) => x.tags?.name?.trim() === s.name);
});
check('every legacy stop name comes from the old list', stops.filter((s) => s.source === 'legacy'), (s) => ![s.name, ...s.aliases].every((n) => oldNames.has(n)));

// ---- route stops: how they were found, and their street
const relationOf = (d) => versions.get(d.sourceReference);
const waysOf = (d) => relationOf(d).members.filter((m) => m.type === 'way').map((m) => elementsOfRoutes.get(`way/${m.ref}`)).filter(Boolean);
const elementsOfRoutes = new Map(raw.elements.map((e) => [`${e.type}/${e.id}`, e]));
const rebuiltCodes = ['12D', '12G', '12I', '12L', '17B', '17C', '17D', '22I', '23', '23D'];
const visits = directions.flatMap((d) => d.stops.map((s) => ({ d, s, stop: byKey.get(s.stopKey) })));
check('match_method is known and fits the source', visits, ({ d, s }) => (d.source === 'legacy' ? s.matchMethod !== 'legacy' : !['osm_member', 'inferred_from_path', 'name_match'].includes(s.matchMethod)));
check('stops are inferred only on the ten old-style routes', visits.filter(({ s }) => s.matchMethod === 'inferred_from_path'), ({ d }) => !rebuiltCodes.includes(d.routeCode));
check('osm_member stops are members of the relation', visits.filter(({ s }) => s.matchMethod === 'osm_member'), ({ d, stop }) => !relationOf(d).members.some((m) => /stop|platform/.test(m.role) && nameKey(elementsOfRoutes.get(`${m.type}/${m.ref}`)?.tags?.name ?? '') === nameKey(stop.name)));
check('street_name is a road of the relation; none for old lists', visits.filter(({ d, s }) => s.streetName !== null || d.source === 'legacy'), ({ d, s }) => (d.source === 'legacy' ? s.streetName !== null : !waysOf(d).some((w) => w.tags?.name === s.streetName)));

// Side of the road, worked out here from the saved path and the raw nodes, not with the build's own function.
const mappedStops = [...elements.values()].filter((e) => e.type === 'node' && (e.tags?.highway === 'bus_stop' || e.tags?.public_transport));
function sideOf(path, node) {
  const kx = 111_195 * Math.cos((node.lat * Math.PI) / 180);
  let best = null;
  path.slice(1).forEach((b, i) => {
    const [ax, ay] = [(path[i].lon - node.lon) * kx, (path[i].lat - node.lat) * 111_195];
    const [dx, dy] = [(b.lon - path[i].lon) * kx, (b.lat - path[i].lat) * 111_195];
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    const [px, py] = [ax + t * dx, ay + t * dy]; // from the stop to the closest point of the path
    const metres = Math.hypot(px, py);
    // Heading (dx, dy), the right-hand side is (dy, -dx); the stop lies at -(px, py) from the path.
    if (!best || metres < best.metres) best = { metres, right: -px * dy + py * dx > 0 };
  });
  return best;
}
check('inferred stops are mapped on the right of the path within 15 m, or on a one-way road', visits.filter(({ s }) => s.matchMethod === 'inferred_from_path'), ({ d, stop }) => {
  const line = decodePolyline(d.path);
  return !mappedStops.filter((e) => nameKey(e.tags.name ?? '') === nameKey(stop.name)).some((e) => {
    const side = sideOf(line, e);
    return side.metres <= LIMITS.besidePathM + 1.5 && (side.right || side.metres <= 2.5) && !isGenericStopName(e.tags.name);
  });
});
check('inferred stops are not BRT, MyBus or coach stops', visits.filter(({ s }) => s.matchMethod === 'inferred_from_path'), ({ stop }) => {
  const listed = raw.elements.some((r) => r.type === 'relation' && codes.includes(r.tags.ref) && r.members.some((m) => m.ref === stop.osmId));
  return !listed && isOtherServiceStop(elements.get(`${stop.osmType}/${stop.osmId}`).tags);
});

// ---- decisions of the project owner
const statusOf = (code) => directions.filter((d) => d.routeCode === code).map((d) => d.reviewStatus);
check('routes that must stay in review', [...rebuiltCodes, '04H', '04I', '03L', '09G', '20A', '21A'], (c) => statusOf(c).some((s) => s !== 'needs_review'));
check('04H and 04I use the approved return trips', [['04H', 21256981], ['04I', 21256979]], ([c, id]) => !directions.some((d) => d.routeCode === c && d.direction === 'inbound' && d.sourceReference.startsWith(`relation/${id} `)));
check('the real 04D and MI05-B are not used', [21254495, 21254496, 3171826], (id) => directions.some((d) => d.sourceReference?.startsWith(`relation/${id} `)));
check('MI-05A keeps its old list', directions.filter((d) => d.routeCode === 'MI-05A'), (d) => d.source !== 'legacy' || d.stops.length !== legacy.find((r) => r.code === 'MI-05A').stops.length);
const namesOf = (d) => d.stops.map((s) => byKey.get(s.stopKey).name);
const ridden = ['SM City Cebu PUJ Terminal', 'CTU', 'Cebu Metropolitan Cathedral', 'Jakosalem', 'Gaisano Capital South', 'Cebu City Medical Center', 'CIT'];
check('10H and 10M pass the places the owner rode past, in order', ['10H', '10M'], (c) => {
  const names = namesOf(directions.find((d) => d.routeCode === c && d.direction === 'inbound'));
  const at = ridden.map((n) => names.indexOf(n));
  return at.some((x, i) => x === -1 || (i && x <= at[i - 1]));
});
check('10H and 10M go from CIT to SM City Cebu on the way back', ['10H', '10M'], (c) => {
  const names = namesOf(directions.find((d) => d.routeCode === c && d.direction === 'outbound'));
  return names.indexOf('CIT') === -1 || names.findLastIndex((n) => /^SM City Cebu/.test(n)) < names.indexOf('CIT');
});
check('the wrong start of the old 10M list is gone', [legacy.find((r) => r.code === '10M')], (r) => r.stops[0] !== 'Bulacao' || r.stops[1] === 'N. Bacalso Avenue' || r.stops.length !== legacySource.routes.find((x) => x.route_code === '10M').stops.length - 4);
check('every other old list is unchanged', legacy.filter((r) => r.oldCode !== '10M'), (r) => JSON.stringify(r.stops) !== JSON.stringify(legacySource.routes.find((x) => x.route_code === r.oldCode).stops.map((s) => s.trim())));
const aliases = ['Cebu Institute of Technology - University', 'Cebu Institute of Technology', 'CIT-U', 'CITU'];
check('CIT has its aliases, CIT - Tres de Abril does not', stops.filter((s) => s.source === 'osm' && /^CIT\b/.test(s.name)), (s) => aliases.some((a) => s.aliases.includes(a) !== (s.name === 'CIT')));

check('source reference is a real relation and version', directions.filter((d) => d.source === 'osm'), (d) => {
  const other = decisions.returnUnderOtherCode[d.routeCode];
  const relation = versions.get(d.sourceReference);
  return relation?.tags.ref !== (other?.relation === relation?.id ? other.osmCode : d.routeCode);
});

check('one-direction variants need review', variants.filter((v) => v.length === 1 && v[0].direction !== 'loop'), ([d]) => d.reviewStatus !== 'needs_review');
check('legacy routes: one outbound "Main", no distance, no path, needs review', directions.filter((d) => d.source === 'legacy'), (d) => d.variantName !== 'Main' || d.direction !== 'outbound' || d.distanceM !== null || d.path !== null || d.sourceReference !== null || d.reviewStatus !== 'needs_review');
check('unknown distance needs review', directions.filter((d) => d.distanceM === null), (d) => d.reviewStatus !== 'needs_review');
check('needs review exactly when there is a reason', directions, (d) => (d.reviewStatus === 'needs_review') !== d.reviewReasons.length > 0);
check('"Main" is used only for single variants', codes, (c) => {
  const names = new Set(directions.filter((d) => d.routeCode === c).map((d) => d.variantName));
  return names.size > 1 === names.has('Main');
});

const rowCount = (table) => sql.split(`INSERT INTO ${table} (`)[1].split(';\n')[0].split('\n').filter((l) => l.startsWith('  (')).length;
const expectedRows = [['import_stops', stops.length], ['import_directions', directions.length], ['import_route_stops', directions.reduce((n, d) => n + d.stops.length, 0)]];
check('SQL has every row', expectedRows, ([table, n]) => rowCount(table) !== n);
check('SQL only inserts', ['DELETE', 'UPDATE', 'TRUNCATE', 'ALTER', 'DROP TABLE'], (word) => new RegExp(`^\\s*${word}\\b`, 'im').test(sql));
check('SQL quotes are balanced', sql.split('\n').filter((l) => l.startsWith('  (')), (l) => (l.match(/'/g) ?? []).length % 2 !== 0);
check('SQL has no Flyway placeholder', [sql], (t) => t.includes('${'));

const rebuilt = await buildData();
const again = toOutput(rebuilt);
const { knownAnswer } = rebuilt;
check('stop inference finds 99% of the listed stops, and 94% of its finds are listed', [knownAnswer], (k) => k.foundAndListed < 0.99 * k.listed || k.foundAndListed < 0.94 * k.found);
check('building again gives the same JSON and SQL', [
  [`${JSON.stringify(again, null, 1)}\n`, JSON.stringify(output, null, 1) + '\n'],
  [renderSql(again), sql.replaceAll('\r\n', '\n')],
], ([a, b]) => a !== b);
check('report names every route and the attribution', [...codes, 'https://www.openstreetmap.org/copyright'], (t) => !report.includes(t));

// SM City Cebu and Colon Street, from the raw roads and positions only: no street_name, no build code.
const colonWays = raw.elements.filter((e) => e.type === 'way' && e.tags?.name === 'Colon Street');
const metresTo = (geometry, p) => sideOf(geometry, p).metres;
function onColonStreet(d, stop) {
  const node = { lat: stop.latitude, lon: stop.longitude };
  const own = new Set(waysOf(d).map((w) => w.id));
  const nearest = waysOf(d).map((w) => ({ w, m: metresTo(w.geometry, node) })).sort((a, b) => a.m - b.m)[0];
  return colonWays.some((w) => own.has(w.id) && metresTo(w.geometry, node) <= nearest.m + 0.5);
}
const rides = { 'SM City Cebu to Colon Street': [], 'Colon Street to SM City Cebu': [] };
for (const d of directions.filter((x) => x.source === 'osm' && waysOf(x).some((w) => w.tags?.name === 'Colon Street'))) {
  const seen = d.stops.map((s) => byKey.get(s.stopKey));
  const sm = seen.flatMap((s, i) => (/^SM City Cebu/.test(s.name) ? [i] : []));
  const colon = seen.flatMap((s, i) => (onColonStreet(d, s) ? [i] : []));
  if (sm.some((i) => colon.some((j) => j > i))) rides['SM City Cebu to Colon Street'].push(d);
  if (colon.some((i) => sm.some((j) => j > i))) rides['Colon Street to SM City Cebu'].push(d);
}
const fromBuild = (first, second) => directions.filter((d) => d.stops.some((a, i) => first(a) && d.stops.slice(i + 1).some(second)));
const smVisit = (s) => /^SM City Cebu/.test(byKey.get(s.stopKey).name);
const colonVisit = (s) => s.streetName === 'Colon Street';
const label = (d) => `${d.routeCode} ${d.direction}`;
check('street_name finds the same SM City Cebu - Colon Street rides as the raw roads', [
  [rides['SM City Cebu to Colon Street'], fromBuild(smVisit, colonVisit)], [rides['Colon Street to SM City Cebu'], fromBuild(colonVisit, smVisit)],
], ([a, b]) => a.map(label).join() !== b.map(label).join());

let failed = 0;
for (const r of results) {
  if (r.wrong) failed++;
  console.log(`${r.wrong ? 'FAIL' : 'ok  '} ${r.name} (${r.checked - r.wrong}/${r.checked})${r.sample.map((s) => `\n       ${s}`).join('')}`);
}
for (const [name, found] of Object.entries(rides)) console.log(`${name}: ${found.map((d) => `${label(d)} (${waysOf(d).filter((w) => w.tags?.name === 'Colon Street').length} Colon Street ways)`).join(', ') || 'none'}`);
console.log(`Stop inference on known routes: ${JSON.stringify(knownAnswer)}`);
console.log(`${results.length - failed} of ${results.length} checks passed`);
process.exitCode = failed ? 1 : 0;
