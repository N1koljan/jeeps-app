// Builds the route data from the saved OpenStreetMap files. No network access; the same input
// always gives the same output.
//
//   node scripts/osm/build.mjs
//
// Stops without writing anything when V5 would change: it has already run on the live database.
// Writes data/generated/route-data.json, backend/src/main/resources/db/migration/V5__route_data.sql and docs/route-data-report.md
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import {
  assemblePath, clusterByName, encodePolyline, findPlace, haversine, inferStops, isStreetName, lineLength,
  matchStrength, mayBeNear, mergeInRow, nameKey, pairDirections, passes, placeStops, routeThroughMembers,
} from './lib.mjs';
import { renderSql } from './sql.mjs';
import { renderReport } from './report.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const LIMITS = {
  bigGapM: 50, // a longer gap makes the distance unknown
  fewStops: 5, // fewer named OSM stops than this: match our own stop names to places near the path
  nearPathM: 100, // how close such a place must be
  sameStopM: 150, // same name and closer than this: one stop
  turnM: 1000, // one direction should end this close to where the other starts
  besidePathM: 15, // a stop this close to the path is on its curb; 99% of OSM's own route stops are within 12 m
  samePlaceM: 60, // a name match this close to an inferred stop, along the path, is the same place to get off
  lengthRatio: 1.4, // one direction longer than the other by this much needs a look
  emptyM: 1500, // a stretch this long without a stop is reported as poor
  stopOffsetM: 60, // an OSM stop further than this from the path is suspicious
  unusedPercent: 25, // more unused member streets than this is reported as a problem
};

const isOtherService = (tags) => /Ceres|Chan Transit|MyBus|Bus Rapid|Airport Authority/i.test(`${tags.name} ${tags.operator} ${tags.network}`);
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const round1 = (n) => Math.round(n * 10) / 10;

/** The 53 original routes, with the known errors of their stop lists taken out. */
export function readLegacyRoutes(legacy, decisions) {
  return legacy.routes.map((r) => {
    const fix = decisions.legacyListFixes[r.route_code];
    const stops = r.stops.map((s) => s.trim());
    const removed = stops.slice(0, fix?.dropFirst ?? 0);
    if (fix && JSON.stringify(removed) !== JSON.stringify(fix.expect)) throw new Error(`${r.route_code}: the legacy list is not what decisions.json expects`);
    return { oldCode: r.route_code, code: decisions.routeCodeFixes[r.route_code] ?? r.route_code, name: r.route_name, stops: stops.slice(removed.length), removed };
  });
}

/** Stops only used by the Cebu BRT, MyBus, coaches or ferries. */
export function isOtherServiceStop(tags) {
  const text = `${tags.name} ${tags.operator} ${tags.network} ${tags.description}`;
  return /BRT|MyBus|MyCity Bus|Bus Stop|Bus Rapid|Metro Rapid|Ceres|LTFRB PUB/i.test(text) || Boolean(tags.ferry || tags.mooring || tags.cargo) || tags.public_transport === 'station';
}

/** "Jeepney Stop" is a description, not the name of a place. */
export const isGenericStopName = (name) => /^(jeepney|jeep|bus|puj)?\s*(stop|terminal)$/i.test(name.trim());

function jeepneyEvidence(tags) {
  if (/jeep/i.test(`${tags.name} ${tags.description} ${tags.operator}`)) return 'tagged or named as a jeepney';
  if (tags.bus === 'share_taxi' || tags.share_taxi === 'yes') return 'tagged share_taxi';
  if (/LTFRB PUJ/.test(tags.network ?? '')) return 'network LTFRB PUJ';
  return null;
}

// ---------------------------------------------------------------- one OSM relation -> directions

function readRelation(relation, osm, decisions) {
  const ways = relation.members.filter((m) => m.type === 'way' && !/stop|platform/.test(m.role)).map((m) => osm.ways.get(m.ref));
  const stopMembers = relation.members.filter((m) => /stop|platform/.test(m.role));
  const unnamed = [];
  const stops = [];
  for (const member of stopMembers) {
    const element = (member.type === 'node' ? osm.nodes : osm.ways).get(member.ref);
    const name = element?.tags?.name?.trim();
    if (!name) {
      unnamed.push(member.ref);
      continue;
    }
    const at = member.type === 'node' ? element : { lat: element.geometry[0].lat, lon: element.geometry[0].lon };
    stops.push({ name, lat: at.lat, lon: at.lon, osmType: member.type, osmId: member.ref, isStop: true });
  }
  const base = {
    relationId: relation.id,
    version: relation.version,
    timestamp: relation.timestamp,
    name: relation.tags.name ?? null,
    evidence: jeepneyEvidence(relation.tags),
    unnamedStops: unnamed.length,
  };
  const combined = decisions.combinedRelations[relation.id];
  if (!combined) {
    const line = assemblePath(ways);
    const ends = decisions.singleRelationEnds[relation.id];
    return [{ ...base, kind: 'single', from: relation.tags.from ?? ends?.from ?? null, to: relation.tags.to ?? ends?.to ?? null, line, stops }];
  }

  const ignoreOneway = new Set(combined.ignoreOneway ?? []);
  const { a, b } = combined;
  const tries = [
    { direction: 'outbound', from: a.name, to: b.name, nodes: [a.node, b.node] },
    { direction: 'inbound', from: b.name, to: a.name, nodes: [b.node, ...(combined.inboundVia ?? []), a.inboundNode ?? a.node] },
  ];
  const used = new Set();
  const found = [];
  for (const t of tries) {
    const line = routeThroughMembers(ways, t.nodes, { ignoreOneway });
    if (!line) continue;
    line.usedWays.forEach((id) => used.add(id));
    found.push({ ...base, kind: 'combined', direction: t.direction, from: t.from, to: t.to, line, stops: [] });
  }
  const total = ways.reduce((sum, w) => sum + lineLength(w.geometry), 0);
  const unusedStreets = new Map();
  let unused = 0;
  for (const way of new Set(ways)) {
    if (used.has(way.id)) continue;
    const metres = lineLength(way.geometry);
    unused += metres;
    const street = way.tags?.name ?? '(unnamed road)';
    unusedStreets.set(street, (unusedStreets.get(street) ?? 0) + metres);
  }
  const summary = {
    unusedPercent: Math.round((unused / total) * 100),
    unusedStreets: [...unusedStreets].filter(([, m]) => m >= 100).sort((x, y) => y[1] - x[1]).map(([street, m]) => `${street} ${Math.round(m)} m`),
  };
  return found.map((d) => ({ ...d, combined: summary }));
}

function finishDirection(item, legacyStops, osm, decisions) {
  const { places } = osm;
  const { points, gaps, ridden } = item.line;
  const gapsAt = new Set(gaps.map((g) => g.at));
  const notes = [];
  const review = [];
  const unmatched = [];
  let stopsFrom = 'osm';
  let placed;

  const stops = item.stops;
  const replaced = [];
  if (stops.length < LIMITS.fewStops) {
    stopsFrom = stops.length ? 'osm and matched' : 'matched';
    const nearby = [];
    for (const place of places) {
      if (!mayBeNear(points, place)) continue;
      const near = passes(points, place, 40, gapsAt);
      if (Math.min(...near.map((n) => n.offset)) <= LIMITS.nearPathM) nearby.push({ ...place, near });
    }
    const taken = new Map(stops.map((s) => [`${s.osmType}/${s.osmId}`, { place: s, method: 'osm_member', ...passes(points, s, 40, gapsAt)[0] }]));
    // On a rebuilt route, mapped stops are added by position and side of the road below. A name match to
    // one of them would only bring in a stop on the wrong side or on another street.
    const rebuilt = Boolean(decisions.combinedRelations[item.relationId]);
    const candidates = rebuilt ? nearby.filter((p) => !p.isStop) : nearby;
    for (const name of new Set(legacyStops)) {
      const { place, reason } = findPlace(name, candidates, LIMITS.sameStopM, places);
      if (!place) {
        unmatched.push({ name, reason });
        continue;
      }
      const key = `${place.osmType}/${place.osmId}`;
      const known = [...taken.values()].some((t) => nameKey(t.place.name) === nameKey(place.name) && haversine(t.place, place) <= LIMITS.sameStopM);
      if (known) continue;
      const best = [...place.near].sort((a, b) => a.offset - b.offset || a.along - b.along)[0];
      if (place.near.length > 1) notes.push(`The path passes "${place.name}" ${place.near.length} times; only the closest pass is listed.`);
      const { near, ...rest } = place;
      taken.set(key, { place: rest, method: 'name_match', legacyName: name, ...best });
    }
    placed = [...taken.values()];
    if (rebuilt) {
      const inferred = inferStops(item.line, osm.jeepneyStops, osm.roads, { maxOffset: LIMITS.besidePathM }).map((p) => ({ ...p, method: 'inferred_from_path' }));
      placed = placed.filter((p) => {
        const same = inferred.find((i) => {
          const metres = haversine(i.place, p.place);
          const apart = Math.abs(i.along - p.along);
          return apart <= LIMITS.samePlaceM || (metres <= LIMITS.sameStopM && apart <= LIMITS.sameStopM && matchStrength(p.place.name, i.place.name) > 0);
        });
        if (same) replaced.push({ name: p.legacyName, by: same.place.name });
        return !same;
      });
      placed.push(...inferred);
      const stopNames = nearby.filter((p) => p.isStop).map((p) => p.name);
      for (const u of unmatched) {
        if (inferred.some((i) => matchStrength(u.name, i.place.name) > 0)) u.covered = true;
        else if (!isStreetName(u.name) && stopNames.some((n) => matchStrength(u.name, n) > 0)) u.reason = 'its mapped stop is on the other side of the road or on another street';
      }
      for (let i = unmatched.length; i--; ) if (unmatched[i].covered) unmatched.splice(i, 1);
      stopsFrom = placed.some((p) => p.method === 'name_match') ? 'inferred and matched' : 'inferred';
    }
    placed.sort((a, b) => a.along - b.along);
    if (stopsFrom.startsWith('inferred')) review.push('OSM does not say which stops this route uses; mapped jeepney stops beside the path were added');
    else review.push(stops.length ? `OSM has only ${stops.length} stops; the rest were matched from our old list` : 'stops were matched from our old list, not taken from OSM');
  } else {
    const result = placeStops(points, stops, gapsAt);
    if (!result) throw new Error(`Cannot place the stops of relation ${item.relationId}`);
    placed = result.placed.map((p) => ({ ...p, method: 'osm_member' }));
    if (result.moved.length) review.push(`OSM lists ${result.moved.map((m) => `"${m.name}"`).join(', ')} out of order; moved to where the path passes`);
    const far = placed.filter((p) => p.offset > LIMITS.stopOffsetM);
    if (far.length) review.push(`stops far from the path: ${far.map((p) => p.place.name).join(', ')}`);
  }
  const { kept, dropped } = mergeInRow(placed, LIMITS.besidePathM);
  placed = kept;

  if (item.kind === 'single' && item.line.againstOneway > 0) review.push(`${Math.round(item.line.againstOneway)} m of the path runs against a one-way tag`);
  const bigGaps = gaps.filter((g) => g.metres > LIMITS.bigGapM);
  if (bigGaps.length) review.push(`${bigGaps.length} gap(s) over ${LIMITS.bigGapM} m, so the distance is unknown`);
  if (item.kind === 'combined') review.push('direction rebuilt from an old relation that mixes both directions');
  if (item.combined?.unusedPercent > LIMITS.unusedPercent) review.push(`${item.combined.unusedPercent}% of the mapped streets are not used by either direction`);
  const known = bigGaps.length === 0;
  const distanceM = known ? Math.round(ridden) : null;

  return {
    direction: item.direction ?? null,
    from: item.from,
    to: item.to,
    source: 'osm',
    sourceReference: `relation/${item.relationId} v${item.version}`,
    relationId: item.relationId,
    relationName: item.name,
    kind: item.kind,
    evidence: item.evidence,
    line: item.line,
    path: encodePolyline(points),
    distanceM,
    riddenM: Math.round(ridden),
    gaps: gaps.map((g) => round1(g.metres)),
    againstOnewayM: Math.round(item.line.againstOneway),
    unnamedStops: item.unnamedStops,
    combined: item.combined ?? null,
    start: points[0],
    end: points.at(-1),
    stopsFrom,
    droppedStops: dropped,
    replaced,
    stops: placed.map((p) => ({ ...p.place, method: p.method, street: osm.ways.get(item.line.roadIds[p.segment])?.tags?.name ?? null, segment: p.segment, along: known ? Math.min(Math.round(p.along), distanceM) : null, orderAlong: Math.round(p.along) })),
    unmatched,
    notes,
    review,
  };
}

// ---------------------------------------------------------------- variants

const words = (text) => nameKey(text).split(' ');
const mentions = (part, texts) => texts.filter(Boolean).some((t) => words(part).every((w) => words(t).includes(w)));

/** Positive when the direction runs in the order of our route name. */
function nameOrderScore(d, routeName) {
  const sides = routeName.split(' - ');
  if (sides.length < 2) return 0;
  const parts = (side) => side.split(',').map((s) => s.trim());
  const starts = [d.from, d.stops[0]?.name];
  const ends = [d.to, d.stops.at(-1)?.name];
  const hit = (side, texts) => (parts(side).some((p) => mentions(p, texts)) ? 1 : 0);
  return hit(sides[0], starts) + hit(sides[1], ends) - hit(sides[0], ends) - hit(sides[1], starts);
}

/** Order of our old stop list compared with this direction: above 0 means the same order. */
function legacyOrderScore(d, legacyStops) {
  const positions = [];
  for (const name of legacyStops) {
    const i = d.stops.findIndex((s) => matchStrength(name, s.name) === 2);
    if (i !== -1) positions.push(i);
  }
  let score = 0;
  for (let i = 0; i < positions.length; i++) for (let j = i + 1; j < positions.length; j++) score += Math.sign(positions[j] - positions[i]);
  return score;
}

function setDirections(directions, route, decisions) {
  if (directions.every((d) => d.direction)) return 'terminals chosen in decisions.json';
  const chosen = decisions.outbound[route.code];
  const score = (fn) => (directions.length === 2 ? fn(directions[0]) - fn(directions[1]) : fn(directions[0]));
  let value = 0;
  let how = '';
  if (chosen) {
    value = directions[0].relationId === chosen.relation ? 1 : -1;
    how = chosen.reason;
  }
  if (!value) {
    value = score((d) => nameOrderScore(d, route.name));
    how = 'order of our route name';
  }
  if (!value) {
    value = score((d) => legacyOrderScore(d, route.stops));
    how = 'order of our old stop list (the route name does not settle it)';
  }
  if (!value) {
    value = /outbound/i.test(directions[0].relationName ?? '') ? 1 : /inbound/i.test(directions[0].relationName ?? '') ? -1 : 0;
    how = 'the OSM name says so';
  }
  if (!value) throw new Error(`${route.code}: cannot tell outbound from inbound; add it to decisions.json`);
  directions[0].direction = value > 0 ? 'outbound' : 'inbound';
  if (directions[1]) directions[1].direction = value > 0 ? 'inbound' : 'outbound';
  return how;
}

function fixEndNames(directions, notes) {
  const [x, y] = directions;
  if (x && y) {
    if (x.from && x.from === y.from && x.to === y.to) {
      const wrong = [x, y].find((d) => d.direction === 'inbound');
      [wrong.from, wrong.to] = [wrong.to, wrong.from];
      wrong.review.push(`OSM gives both directions the same from/to tags; swapped here because relation/${wrong.relationId} runs from "${wrong.stops[0].name}" to "${wrong.stops.at(-1).name}"`);
    }
    for (const [d, other] of [[x, y], [y, x]]) {
      if (!d.from && other.from) {
        [d.from, d.to] = [other.to, other.from];
        notes.push(`relation/${d.relationId} has no from/to tags; taken from the other direction.`);
      }
    }
  }
  for (const d of directions) {
    if (d.from && d.to) continue;
    d.from = d.stops[0]?.name ?? null;
    d.to = d.stops.at(-1)?.name ?? null;
    notes.push(`relation/${d.relationId} has no from/to tags; the first and last stop are used.`);
  }
}

function checkRouteName(route, variant) {
  const ends = [];
  const middle = [];
  for (const d of variant.directions) {
    ends.push(d.from, d.to, d.stops[0]?.name, d.stops.at(-1)?.name);
    middle.push(d.relationName, ...d.stops.map((s) => s.name));
  }
  for (const part of route.name.split(/ - |, /).map((s) => s.trim())) {
    if (mentions(part, ends)) continue;
    if (mentions(part, middle)) variant.notes.push(`Our name says "${part}", which OSM has along the way or in the route name, not as an end.`);
    else variant.review.push(`our route name says "${part}", which OSM does not mention`);
  }
}

function buildOsmVariants(route, relations, osm, decisions) {
  const all = relations.flatMap((r) => readRelation(r, osm, decisions)).map((item) => finishDirection(item, route.stops, osm, decisions));
  // A direction without a boarding and a drop-off stop cannot be used, so it is left out and reported.
  const directions = all.filter((d) => d.stops.length >= 2);
  route.leftOut = all.filter((d) => d.stops.length < 2);
  const combined = directions.filter((d) => d.kind === 'combined');
  const groups = combined.length
    ? [combined]
    : pairDirections(directions.map((d) => ({ ...d, name: d.relationName })), LIMITS.turnM);
  return groups.map((group) => {
    const members = group.map((m) => directions.find((d) => d.relationId === m.relationId && d.direction === m.direction));
    const variant = { name: groups.length === 1 ? 'Main' : members[0].relationName, directions: members, notes: [], review: [] };
    variant.outboundBecause = setDirections(members, route, decisions);
    fixEndNames(members, variant.notes);
    members.sort((a, b) => (a.direction === 'outbound' ? 0 : 1) - (b.direction === 'outbound' ? 0 : 1));
    if (members.length === 1) variant.review.push(`only the ${members[0].direction} direction was found`);
    else {
      variant.turnsM = [haversine(members[0].end, members[1].start), haversine(members[1].end, members[0].start)].map(Math.round);
      if (Math.max(...variant.turnsM) > LIMITS.turnM) variant.review.push(`the two directions do not meet: ends are ${variant.turnsM.join(' m and ')} m apart`);
    }
    const lengths = members.map((d) => d.distanceM);
    if (members.length === 2 && lengths.every(Boolean) && Math.max(...lengths) >= LIMITS.lengthRatio * Math.min(...lengths)) {
      variant.review.push(`one direction is ${(Math.max(...lengths) / Math.min(...lengths)).toFixed(2)} times as long as the other`);
    }
    for (const d of members) {
      const other = decisions.returnUnderOtherCode[route.code];
      if (other?.relation === d.relationId) variant.review.push(`OSM codes the ${d.direction} trip ${other.osmCode}; used here because it has the same name and runs the opposite way`);
    }
    checkRouteName(route, variant);
    return variant;
  }).sort((a, b) => byText(a.name, b.name));
}

function buildLegacyVariant(route) {
  const stops = [];
  const notes = [];
  const droppedStops = [];
  for (const name of route.stops) {
    if (stops.length && nameKey(stops.at(-1).name) === nameKey(name)) droppedStops.push({ name, dropped: null, metres: null });
    else stops.push({ name, lat: null, lon: null, osmType: null, osmId: null, method: 'legacy', street: null, along: null });
  }
  return {
    name: 'Main',
    outboundBecause: 'the old list has one direction only',
    notes,
    review: ['no usable OSM relation; old stop list kept as it was', 'only the outbound direction was found'],
    directions: [{
      direction: 'outbound', from: stops[0].name, to: stops.at(-1).name, source: 'legacy', sourceReference: null, relationId: null,
      relationName: null, kind: 'legacy', path: null, distanceM: null, gaps: [], stopsFrom: 'legacy', droppedStops, replaced: [], stops, unmatched: [], notes: [], review: [], unnamedStops: 0,
    }],
  };
}

// ---------------------------------------------------------------- shared stops

function mostCommon(names) {
  const counts = new Map();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || byText(a[0], b[0]))[0][0];
}

function buildStops(routes, decisions) {
  const uses = routes.flatMap((r) => r.variants.flatMap((v) => v.directions.flatMap((d) => d.stops.map((stop) => ({ stop, route: r, d })))));
  const stops = [];

  const osmItems = new Map();
  for (const { stop } of uses) if (stop.osmId) osmItems.set(`${stop.osmType}/${stop.osmId}`, stop);
  const clusters = clusterByName([...osmItems.values()].sort((a, b) => byText(a.osmType, b.osmType) || a.osmId - b.osmId), LIMITS.sameStopM);
  const clusterOf = new Map();
  for (const c of clusters) {
    // Mapped stops come before buildings with the same name.
    const main = [...c.items].sort((a, b) => Number(b.isStop) - Number(a.isStop) || a.osmId - b.osmId)[0];
    const stop = {
      name: mostCommon(c.items.map((i) => i.name)), names: new Set(c.items.map((i) => i.name)), lat: main.lat, lon: main.lon,
      osmType: main.osmType, osmId: main.osmId, source: 'osm', merged: c.items.map((i) => `${i.osmType}/${i.osmId}`),
    };
    stops.push(stop);
    for (const i of c.items) clusterOf.set(`${i.osmType}/${i.osmId}`, stop);
  }

  const legacyNames = new Map();
  for (const { stop } of uses) if (!stop.osmId) legacyNames.set(nameKey(stop.name), [...(legacyNames.get(nameKey(stop.name)) ?? []), stop.name]);
  const legacyOf = new Map();
  for (const [key, names] of legacyNames) {
    const stop = { name: mostCommon(names), names: new Set(names), lat: null, lon: null, osmType: null, osmId: null, source: 'legacy', merged: [] };
    stops.push(stop);
    legacyOf.set(key, stop);
  }

  // Our old spelling of a stop on an OSM route becomes an alias, so people can still search for it.
  for (const { stop, route } of uses) {
    if (!stop.osmId) continue;
    const target = clusterOf.get(`${stop.osmType}/${stop.osmId}`);
    for (const name of route.stops) if (!isStreetName(name) && matchStrength(name, stop.name) > 0) target.names.add(name);
  }

  for (const extra of decisions.stopAliases) {
    const targets = stops.filter((s) => s.source === 'osm' && s.name === extra.stop);
    if (!targets.length) throw new Error(`No stop named ${extra.stop} for its aliases`);
    for (const t of targets) for (const alias of extra.aliases) t.names.add(alias);
  }

  stops.sort((a, b) => byText(a.source === 'osm' ? '0' : '1', b.source === 'osm' ? '0' : '1') || byText(a.name, b.name) || (a.osmId ?? 0) - (b.osmId ?? 0));
  stops.forEach((s, i) => {
    s.key = i + 1;
    const seen = new Set([s.name.toLowerCase()]);
    s.aliases = [...s.names].sort(byText).filter((n) => !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
  });
  for (const { stop } of uses) stop.key = (stop.osmId ? clusterOf.get(`${stop.osmType}/${stop.osmId}`) : legacyOf.get(nameKey(stop.name))).key;
  return stops;
}

/** Runs the stop inference on the routes whose stops OSM lists, to see how often it is right. */
function tryInference(routes, osm) {
  const result = { listed: 0, found: 0, foundAndListed: 0 };
  for (const d of routes.flatMap((r) => r.variants.flatMap((v) => v.directions))) {
    if (d.kind !== 'single' || d.stopsFrom !== 'osm') continue;
    const listed = new Set(d.stops.map((s) => s.osmId));
    // Stops merged with their neighbour are listed too, so they are neither missed nor extra.
    const merged = new Set(d.droppedStops.map((x) => x.dropped.osmId));
    const found = new Set(inferStops(d.line, osm.jeepneyStops, osm.roads, { maxOffset: LIMITS.besidePathM }).map((i) => i.place.osmId).filter((id) => !merged.has(id)));
    result.listed += listed.size;
    result.found += found.size;
    result.foundAndListed += [...found].filter((id) => listed.has(id)).length;
  }
  return result;
}

// ---------------------------------------------------------------- main

export async function buildData() {
  const readJson = async (file) => JSON.parse(await readFile(path.join(ROOT, file), 'utf8'));
  const decisions = await readJson('scripts/osm/decisions.json');
  const info = await readJson('data/osm/fetch-info.json');
  const raw = await readJson('data/osm/raw/routes.json');
  const rawPlaces = await readJson('data/osm/raw/places.json');
  const legacy = await readJson('data/legacy/routes.json');

  const osm = { nodes: new Map(), ways: new Map(), relations: [] };
  for (const e of raw.elements) {
    if (e.type === 'node') osm.nodes.set(e.id, e);
    else if (e.type === 'way') osm.ways.set(e.id, e);
    else osm.relations.push(e);
  }
  osm.relations.sort((a, b) => a.id - b.id);

  // Areas are not places where a jeepney stops, so their centre is not used.
  osm.places = rawPlaces.elements
    .filter((e) => (e.type === 'node' || e.center) && !e.tags.place && !e.tags.landuse && !e.tags.boundary)
    .map((e) => ({
      name: e.tags.name, lat: e.lat ?? e.center.lat, lon: e.lon ?? e.center.lon, osmType: e.type, osmId: e.id,
      isStop: Boolean(e.tags.public_transport || e.tags.highway === 'bus_stop'),
    }))
    .sort((a, b) => byText(a.osmType, b.osmType) || a.osmId - b.osmId);

  osm.roads = [...osm.ways.values()].sort((a, b) => a.id - b.id);
  // A stop that a jeepney relation lists is a jeepney stop, whatever its own tags say.
  const nodesOf = (relations) => new Set(relations.flatMap((r) => r.members.filter((m) => m.type === 'node').map((m) => m.ref)));
  const listed = nodesOf(osm.relations.filter((r) => r.tags.type === 'route' && !isOtherService(r.tags)));
  const listedByOthers = nodesOf(osm.relations.filter((r) => isOtherService(r.tags)));
  osm.jeepneyStops = rawPlaces.elements
    .filter((e) => e.type === 'node' && e.tags.name && (e.tags.highway === 'bus_stop' || e.tags.public_transport) && !isGenericStopName(e.tags.name) && (listed.has(e.id) || !(isOtherServiceStop(e.tags) || listedByOthers.has(e.id))))
    .map((e) => ({ name: e.tags.name.trim(), lat: e.lat, lon: e.lon, osmType: 'node', osmId: e.id, isStop: true }))
    .sort((a, b) => a.osmId - b.osmId);

  const routes = readLegacyRoutes(legacy, decisions);
  if (routes.length !== 53) throw new Error(`Expected 53 routes, read ${routes.length}`);
  const codes = new Set(routes.map((r) => r.code));

  const rejected = [];
  const accepted = new Map();
  const returnFor = new Map(Object.entries(decisions.returnUnderOtherCode).map(([code, x]) => [x.relation, code]));
  for (const relation of osm.relations) {
    const tags = relation.tags;
    const entry = { relationId: relation.id, ref: tags.ref ?? null, name: tags.name ?? null, from: tags.from ?? null, to: tags.to ?? null, type: tags.type };
    if (isOtherService(tags)) rejected.push({ ...entry, group: 'other', reason: 'not a jeepney (provincial bus, city bus, BRT or airport bus)' });
    else if (tags.type === 'route_master') rejected.push({ ...entry, group: 'candidate', reason: 'route master that lists roads instead of routes, so it holds no direction; the two routes with this code are used' });
    else if (codes.has(tags.ref) || returnFor.has(relation.id)) {
      const code = returnFor.get(relation.id) ?? tags.ref;
      accepted.set(code, [...(accepted.get(code) ?? []), relation]);
    }
    else if (decisions.nearCodes[tags.ref]) rejected.push({ ...entry, group: 'candidate', reason: decisions.nearCodes[tags.ref] });
    else rejected.push({ ...entry, group: 'otherCode', reason: 'code is not in our list' });
  }
  // The same route name under another code may be a missing return trip with a wrong code. Reported, never used.
  for (const r of rejected.filter((x) => x.group === 'otherCode' && x.name)) {
    const twin = [...accepted].find(([, relations]) => relations.some((a) => a.tags.name === r.name));
    if (twin) Object.assign(r, { group: 'candidate', reason: `has the same name as our ${twin[0]} relation, but its code in OSM is ${r.ref}` });
  }

  for (const route of routes) {
    const relations = accepted.get(route.code);
    route.variants = relations ? buildOsmVariants(route, relations, osm, decisions) : [buildLegacyVariant(route)];
    for (const variant of route.variants) {
      for (const d of variant.directions) {
        d.reviewReasons = [...variant.review, ...d.review];
        d.reviewStatus = d.reviewReasons.length ? 'needs_review' : 'imported';
      }
      // A variant counts as reviewed only when none of its directions is in doubt. Used in the report only.
      variant.reviewStatus = variant.directions.some((d) => d.reviewStatus === 'needs_review') ? 'needs_review' : 'imported';
    }
  }
  const stops = buildStops(routes, decisions);
  return { info, decisions, routes, stops, rejected, osm, legacy, knownAnswer: tryInference(routes, osm) };
}

/** The part of the build that goes to the database, without working notes. */
export function toOutput({ info, routes, stops }) {
  return {
    attribution: '© OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright',
    osmBaseTimestamp: info.routes.osmBaseTimestamp,
    stops: stops.map((s) => ({ key: s.key, name: s.name, aliases: s.aliases, latitude: s.lat, longitude: s.lon, osmType: s.osmType, osmId: s.osmId, source: s.source })),
    directions: routes.flatMap((r) => r.variants.flatMap((v) => v.directions.map((d) => ({
      routeCode: r.code, variantName: v.name, direction: d.direction, fromName: d.from, toName: d.to, path: d.path, distanceM: d.distanceM,
      source: d.source, sourceReference: d.sourceReference, lastVerifiedAt: null, reviewStatus: d.reviewStatus, reviewReasons: d.reviewReasons,
      stops: d.stops.map((s, i) => ({ order: i + 1, stopKey: s.key, distanceFromStartM: s.along, matchMethod: s.method, streetName: s.street })),
    })))),
  };
}

const V5 = path.join(ROOT, 'backend/src/main/resources/db/migration/V5__route_data.sql');

/** V5 has run on the live database, and Flyway refuses to start when a migration that ran has changed. */
export function checkV5(current, next, rewrite) {
  if (current === null || rewrite || current.replaceAll('\r\n', '\n') === next) return;
  throw new Error('Nothing was written: the new route data differs from V5__route_data.sql, which has already run on the live database. '
    + 'Put the change in a new migration. Use --rewrite-v5 only to look at the difference, and do not commit it.');
}

export async function run({ rewriteV5 = false } = {}) {
  const data = await buildData();
  const output = toOutput(data);
  const sql = renderSql(output);
  const current = await readFile(V5, 'utf8').catch((e) => { if (e.code === 'ENOENT') return null; throw e; });
  checkV5(current, sql, rewriteV5);
  await mkdir(path.join(ROOT, 'data/generated'), { recursive: true });
  await writeFile(path.join(ROOT, 'data/generated/route-data.json'), `${JSON.stringify(output, null, 1)}\n`);
  if (current?.replaceAll('\r\n', '\n') !== sql) await writeFile(V5, sql);
  const crossCheck = await readFile(path.join(ROOT, 'scripts/osm/cross-check.md'), 'utf8');
  await writeFile(path.join(ROOT, 'docs/route-data-report.md'), renderReport(data, LIMITS, crossCheck.replaceAll('\r\n', '\n')));
  console.log(`${output.directions.length} directions, ${output.stops.length} stops, ${output.directions.reduce((n, d) => n + d.stops.length, 0)} route stops written`);
  return data;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run({ rewriteV5: process.argv.includes('--rewrite-v5') });
