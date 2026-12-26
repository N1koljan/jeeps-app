// Checks the generated files. Exits with an error if anything is wrong.
//   node scripts/osm/validate.mjs
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, buildData, parseLegacyRoutes, toOutput } from './build.mjs';
import { decodePolyline, haversine, lineLength, passes } from './lib.mjs';
import { renderSql } from './sql.mjs';

const read = (file) => readFile(path.join(ROOT, file), 'utf8');
const output = JSON.parse(await read('data/generated/route-data.json'));
const sql = await read('data/generated/V5__route_data.sql');
const report = await read('docs/route-data-report.md');
const legacy = parseLegacyRoutes(await read('backend/src/main/resources/data.sql.backup'));
const raw = JSON.parse(await read('data/osm/raw/routes.json'));
const places = JSON.parse(await read('data/osm/raw/places.json'));

const AREA = { south: 10.2, north: 10.5, west: 123.75, east: 124.08 };
const inArea = (p) => p.lat >= AREA.south && p.lat <= AREA.north && p.lon >= AREA.west && p.lon <= AREA.east;
const { stops, directions } = output;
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

const codes = legacy.map((r) => (r.code === '23-' ? '23' : r.code));
check('all 53 codes present', codes, (c) => !directions.some((d) => d.routeCode === c));
check('no code outside the 53', directions, (d) => !codes.includes(d.routeCode));
check('code + variant + direction is unique', directions, (d) => repeated(directions, (x) => `${variantKey(x)}|${x.direction}`).includes(d));
check('variant, from and to are never empty', directions, (d) => !d.variantName?.trim() || !d.fromName?.trim() || !d.toName?.trim());
check('allowed values', directions, (d) => !['outbound', 'inbound', 'loop'].includes(d.direction) || !['needs_review', 'imported'].includes(d.reviewStatus) || !['osm', 'legacy'].includes(d.source));
check('never marked as verified', directions, (d) => d.lastVerifiedAt !== null || d.reviewStatus === 'verified');
check('stop order is 1, 2, 3, ...', directions, (d) => d.stops.length < 2 || d.stops.some((s, i) => s.order !== i + 1));
check('stops exist', directions.flatMap((d) => d.stops), (s) => !byKey.has(s.stopKey));
check('no stop twice in a row', directions, (d) => d.stops.some((s, i) => i && s.stopKey === d.stops[i - 1].stopKey));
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
const versions = new Map(raw.elements.filter((e) => e.type === 'relation').map((e) => [`relation/${e.id} v${e.version}`, e]));
check('source reference is a real relation and version', directions.filter((d) => d.source === 'osm'), (d) => versions.get(d.sourceReference)?.tags.ref !== d.routeCode);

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

const again = toOutput(await buildData());
check('building again gives the same JSON and SQL', [
  [`${JSON.stringify(again, null, 1)}\n`, JSON.stringify(output, null, 1) + '\n'],
  [renderSql(again), sql.replaceAll('\r\n', '\n')],
], ([a, b]) => a !== b);
check('report names every route and the attribution', [...codes, 'https://www.openstreetmap.org/copyright'], (t) => !report.includes(t));

let failed = 0;
for (const r of results) {
  if (r.wrong) failed++;
  console.log(`${r.wrong ? 'FAIL' : 'ok  '} ${r.name} (${r.checked - r.wrong}/${r.checked})${r.sample.map((s) => `\n       ${s}`).join('')}`);
}
console.log(`${results.length - failed} of ${results.length} checks passed`);
process.exitCode = failed ? 1 : 0;
