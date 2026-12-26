// Pure functions used by build.mjs. No file or network access, so they can be unit tested.

const EARTH_RADIUS_M = 6_371_008.8;
const toRad = (degrees) => (degrees * Math.PI) / 180;

// ---------------------------------------------------------------- geometry

export function haversine(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

export function lineLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += haversine(points[i - 1], points[i]);
  return total;
}

/** Google encoded polyline, precision 5. */
export function encodePolyline(points) {
  let out = '';
  let lastLat = 0;
  let lastLon = 0;
  const encode = (value) => {
    let v = value < 0 ? ~(value << 1) : value << 1;
    let text = '';
    while (v >= 0x20) {
      text += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return text + String.fromCharCode(v + 63);
  };
  for (const p of points) {
    const lat = Math.round(p.lat * 1e5);
    const lon = Math.round(p.lon * 1e5);
    out += encode(lat - lastLat) + encode(lon - lastLon);
    lastLat = lat;
    lastLon = lon;
  }
  return out;
}

export function decodePolyline(text) {
  const points = [];
  let i = 0;
  let lat = 0;
  let lon = 0;
  const next = () => {
    let result = 0;
    let shift = 0;
    let byte;
    do {
      byte = text.charCodeAt(i++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < text.length) {
    lat += next();
    lon += next();
    points.push({ lat: lat / 1e5, lon: lon / 1e5 });
  }
  return points;
}

// ---------------------------------------------------------------- path from ordered way members

const isOneway = (way) =>
  ['yes', '1', 'true'].includes(way.tags?.oneway) ||
  (['roundabout', 'circular'].includes(way.tags?.junction) && way.tags?.oneway !== 'no');

const pointAt = (way, index) => ({ id: way.nodes[index], ...way.geometry[index] });

/** Points of a way from one node index to another. Closed one-way ways only go forward. */
function walk(way, from, to) {
  const last = way.nodes.length - 1;
  const closed = way.nodes[0] === way.nodes[last];
  const forward = () => {
    const points = [];
    for (let i = from; ; i = closed && i === last - 1 ? 0 : i + 1) {
      points.push(pointAt(way, i));
      if (i === to) return points;
    }
  };
  const backward = () => {
    const points = [];
    for (let i = from; ; i = closed && i === 0 ? last - 1 : i - 1) {
      points.push(pointAt(way, i));
      if (i === to) return points;
    }
  };
  if (!closed) return from <= to ? forward() : backward();
  if (isOneway(way)) return forward();
  const a = forward();
  const b = backward();
  return lineLength(a) <= lineLength(b) ? a : b;
}

/**
 * Joins ordered way members into one path. Ways may be stored in either direction and
 * roundabouts are cut to the part that is ridden.
 * Returns the points, every gap (a jump between ways that share no node) and the metres
 * ridden against a one-way tag. Gap jumps are not counted in distance.
 */
export function assemblePath(ways) {
  const points = [];
  const roadIds = []; // roadIds[i] is the way between points i-1 and i, or null in a gap
  const gaps = [];
  let ridden = 0;
  let againstOneway = 0;

  ways.forEach((way, w) => {
    const last = way.nodes.length - 1;
    const closed = way.nodes[0] === way.nodes[last];
    const nextNodes = new Set(ways[w + 1]?.nodes ?? []);
    const current = points.at(-1);

    let entry;
    if (!current) {
      // The first way starts at the end that does not touch the second way.
      const startTouches = nextNodes.has(way.nodes[0]);
      const endTouches = nextNodes.has(way.nodes[last]);
      entry = startTouches && !endTouches ? last : 0;
    } else {
      entry = way.nodes.indexOf(current.id);
      if (entry === -1) {
        const toStart = haversine(current, way.geometry[0]);
        const toEnd = haversine(current, way.geometry[last]);
        const continues = (index) => nextNodes.has(way.nodes[index]);
        if (isOneway(way)) entry = 0;
        else if (continues(last) !== continues(0)) entry = continues(last) ? 0 : last;
        else entry = toStart <= toEnd ? 0 : last;
        gaps.push({ metres: haversine(current, way.geometry[entry]), beforeWay: way.id, at: points.length });
      }
    }

    let exit;
    const shared = way.nodes.map((id, index) => (nextNodes.has(id) ? index : -1)).filter((index) => index !== -1);
    if (closed) {
      exit = shared.find((index) => way.nodes[index] !== way.nodes[entry]) ?? (entry === 0 ? last : entry);
    } else {
      const far = entry === 0 ? last : entry === last ? 0 : null;
      if (far !== null && (shared.length === 0 || shared.includes(far))) exit = far;
      else if (shared.some((index) => index !== entry)) exit = shared.find((index) => index !== entry);
      else exit = far ?? (isOneway(way) ? last : lineLength(way.geometry.slice(0, entry + 1)) > lineLength(way.geometry.slice(entry)) ? 0 : last);
    }

    const piece = closed && entry === 0 && exit === last ? way.nodes.map((_, i) => pointAt(way, i)) : walk(way, entry, exit);
    const length = lineLength(piece);
    ridden += length;
    if (!closed && isOneway(way) && exit < entry) againstOneway += length;
    const joined = points.at(-1)?.id === piece[0].id;
    if (!joined) roadIds.push(null);
    roadIds.push(...piece.slice(1).map(() => way.id));
    points.push(...(joined ? piece.slice(1) : piece));
  });

  return { points, roadIds, gaps, ridden, againstOneway };
}

// ---------------------------------------------------------------- path from an unsorted two-way relation

const TINY_GAP_M = 25;

function shortestThroughMembers(ways, fromNode, toNode, maxGap, ignoreOneway) {
  const edges = new Map();
  const nodes = new Map();
  const hasIncoming = new Set();
  const addEdge = (a, b, cost, wayId) => {
    if (!edges.has(a)) edges.set(a, []);
    edges.get(a).push({ to: b, cost, wayId });
    if (wayId) hasIncoming.add(b);
  };
  for (const way of [...ways].sort((a, b) => a.id - b.id)) {
    for (let i = 0; i < way.nodes.length; i++) {
      nodes.set(way.nodes[i], pointAt(way, i));
      if (i === 0) continue;
      const length = haversine(way.geometry[i - 1], way.geometry[i]);
      addEdge(way.nodes[i - 1], way.nodes[i], length, way.id);
      if (!isOneway(way) || ignoreOneway.has(way.id)) addEdge(way.nodes[i], way.nodes[i - 1], length, way.id);
    }
  }
  // If member roads already join two ends, there is no hole: the way is only closed by a one-way
  // tag, and a jump would cheat. "Join" means at most 3 times the straight distance.
  const neighbours = new Map();
  for (const way of ways) {
    for (let i = 1; i < way.nodes.length; i++) {
      const [a, b] = [way.nodes[i - 1], way.nodes[i]];
      const length = haversine(way.geometry[i - 1], way.geometry[i]);
      neighbours.set(a, [...(neighbours.get(a) ?? []), [b, length]]);
      neighbours.set(b, [...(neighbours.get(b) ?? []), [a, length]]);
    }
  }
  const joinedByRoad = (a, b, metres) => {
    const reached = new Map([[a, 0]]);
    const queue = [a];
    while (queue.length) {
      const id = queue.shift();
      for (const [next, length] of neighbours.get(id) ?? []) {
        const total = reached.get(id) + length;
        if (total > Math.max(50, 3 * metres) || total >= (reached.get(next) ?? Infinity)) continue;
        reached.set(next, total);
        queue.push(next);
      }
    }
    return reached.has(b);
  };
  const jumps = [];
  // A loose end is the end of one way that no other member touches.
  const uses = new Map();
  for (const way of ways) for (const id of new Set(way.nodes)) uses.set(id, (uses.get(id) ?? 0) + 1);
  const ends = new Set(ways.flatMap((way) => [way.nodes[0], way.nodes.at(-1)]));
  const loose = [...ends].filter((id) => uses.get(id) === 1).sort((a, b) => a - b);
  const deadEnds = [...nodes.keys()].filter((id) => !edges.has(id) || loose.includes(id));
  const starts = [...nodes.keys()].filter((id) => !hasIncoming.has(id) || loose.includes(id));
  for (const a of deadEnds.filter((id) => hasIncoming.has(id))) {
    for (const b of starts.filter((id) => edges.has(id) && id !== a)) {
      const metres = haversine(nodes.get(a), nodes.get(b));
      // The large cost makes a jump the last resort.
      if (metres <= maxGap && !joinedByRoad(a, b, metres)) jumps.push([a, b, 2_000 + 10 * metres]);
    }
  }
  // A single missing connector of a few metres may also join a loose end to the end of any member.
  const free = new Set(loose);
  for (const a of ends) {
    for (const b of ends) {
      if (a === b || (!free.has(a) && !free.has(b)) || !hasIncoming.has(a) || !edges.has(b)) continue;
      const metres = haversine(nodes.get(a), nodes.get(b));
      if (metres <= TINY_GAP_M && !joinedByRoad(a, b, metres)) jumps.push([a, b, 500 + 10 * metres]);
    }
  }

  for (const [a, b, cost] of jumps) addEdge(a, b, cost, null);

  const best = new Map([[fromNode, 0]]);
  const previous = new Map();
  const done = new Set();
  while (true) {
    let current = null;
    for (const [id, cost] of best) if (!done.has(id) && (current === null || cost < best.get(current))) current = id;
    if (current === null) return null;
    if (current === toNode) break;
    done.add(current);
    for (const edge of edges.get(current) ?? []) {
      const cost = best.get(current) + edge.cost;
      if (cost < (best.get(edge.to) ?? Infinity)) {
        best.set(edge.to, cost);
        previous.set(edge.to, { from: current, wayId: edge.wayId });
      }
    }
  }

  const points = [nodes.get(toNode)];
  const steps = [];
  for (let id = toNode; id !== fromNode; ) {
    const step = previous.get(id);
    steps.unshift(step);
    points.unshift(nodes.get(step.from));
    id = step.from;
  }
  const gaps = [];
  const usedWays = new Set();
  let ridden = 0;
  let againstOneway = 0;
  const byId = new Map(ways.map((way) => [way.id, way]));
  steps.forEach((step, i) => {
    const metres = haversine(points[i], points[i + 1]);
    if (step.wayId) {
      ridden += metres;
      const way = byId.get(step.wayId);
      if (isOneway(way) && !way.nodes.some((id, n) => id === points[i].id && way.nodes[n + 1] === points[i + 1].id)) againstOneway += metres;
      usedWays.add(step.wayId);
    } else gaps.push({ metres, at: i + 1 });
  });
  return { points, roadIds: [null, ...steps.map((step) => step.wayId)], gaps, ridden, againstOneway, usedWays };
}

/**
 * Older relations hold both directions in one unsorted list. A direction is rebuilt as the
 * shortest route between the given nodes (terminals and any point in between) that uses only
 * member ways and obeys their one-way tags.
 * Where the member list has a hole, a dead end may be joined to the next start if they are
 * within maxGap; each such jump is returned as a gap.
 */
export function routeThroughMembers(ways, stopsAt, { maxGap = 300, ignoreOneway = new Set() } = {}) {
  const joined = { points: [], roadIds: [], gaps: [], ridden: 0, againstOneway: 0, usedWays: new Set() };
  for (let i = 1; i < stopsAt.length; i++) {
    const leg = shortestThroughMembers(ways, stopsAt[i - 1], stopsAt[i], maxGap, ignoreOneway);
    if (!leg) return null;
    const shift = joined.points.length ? joined.points.length - 1 : 0;
    joined.points.push(...(joined.points.length ? leg.points.slice(1) : leg.points));
    joined.roadIds.push(...(joined.roadIds.length ? leg.roadIds.slice(1) : leg.roadIds));
    joined.gaps.push(...leg.gaps.map((gap) => ({ ...gap, at: gap.at + shift })));
    joined.ridden += leg.ridden;
    joined.againstOneway += leg.againstOneway;
    for (const id of leg.usedWays) joined.usedWays.add(id);
  }
  return joined;
}

// ---------------------------------------------------------------- stops along a path

function projectOnSegment(p, a, b) {
  const kx = Math.cos(toRad(p.lat));
  const ax = (a.lon - p.lon) * kx;
  const ay = a.lat - p.lat;
  const dx = (b.lon - a.lon) * kx;
  const dy = b.lat - a.lat;
  const size = dx * dx + dy * dy;
  const t = size === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / size));
  const point = { lat: a.lat + t * (b.lat - a.lat), lon: a.lon + t * (b.lon - a.lon) };
  // The cross product of the direction of travel and the way to the place: below 0 is on the right.
  const side = dy * ax - dx * ay;
  return { t, offset: haversine(p, point), right: side < 0 };
}

/**
 * Every separate time the path passes a place, with the side of the road it is on: the closest point of each stretch that stays
 * within `slack` metres of the closest approach. Sorted by position along the path.
 */
export function passes(points, place, slack = 40, gapsAt = new Set()) {
  const hits = [];
  let along = 0;
  for (let i = 1; i < points.length; i++) {
    if (gapsAt.has(i)) continue; // a jump over a gap is not a road
    const length = haversine(points[i - 1], points[i]);
    const { t, offset, right } = projectOnSegment(place, points[i - 1], points[i]);
    hits.push({ along: along + t * length, offset, right, segment: i });
    along += length;
  }
  const limit = Math.min(...hits.map((h) => h.offset)) + slack;
  const found = [];
  let run = null;
  for (const hit of hits) {
    if (hit.offset > limit) run = null;
    else if (!run) found.push((run = { ...hit }));
    else if (hit.offset < run.offset) Object.assign(run, hit);
  }
  return found;
}

/**
 * Finds mapped stops that a jeepney on this path can use: beside the path and on the right,
 * because the Philippines drives on the right. A stop drawn on the road itself has no side, so it
 * counts only on a one-way road. A stop that is closer to a road the path does not use is skipped:
 * it belongs to a side street or to the opposite carriageway.
 */
export function inferStops(line, stops, roads, { maxOffset, onRoadM = 1, minBetweenPassesM = 200 }) {
  const gapsAt = new Set(line.gaps.map((g) => g.at));
  const used = new Set(line.roadIds);
  const byId = new Map(roads.map((r) => [r.id, r]));
  const others = roads.filter((r) => !used.has(r.id)).map((r) => ({ ...r, box: boxOf(r.geometry) }));
  const found = [];
  for (const stop of stops) {
    if (!mayBeNear(line.points, stop)) continue;
    let last = -Infinity;
    for (const pass of passes(line.points, stop, maxOffset, gapsAt)) {
      if (pass.offset > maxOffset || pass.along - last < minBetweenPassesM) continue;
      const road = byId.get(line.roadIds[pass.segment]);
      if (pass.offset <= onRoadM ? !isOneway(road) : !pass.right) continue;
      const closer = others.some((r) => nearBox(r.box, stop) && Math.min(...passes(r.geometry, stop, 0).map((p) => p.offset)) < pass.offset - 1);
      if (closer) continue;
      last = pass.along;
      found.push({ place: stop, ...pass });
    }
  }
  return found.sort((a, b) => a.along - b.along || a.place.osmId - b.place.osmId);
}

const boxOf = (points) => ({
  south: Math.min(...points.map((p) => p.lat)), north: Math.max(...points.map((p) => p.lat)),
  west: Math.min(...points.map((p) => p.lon)), east: Math.max(...points.map((p) => p.lon)),
});
const nearBox = (box, p, margin = 0.0005) => p.lat > box.south - margin && p.lat < box.north + margin && p.lon > box.west - margin && p.lon < box.east + margin;

/** Quick test that skips places far from the path: false only when no segment is within about 200 m. */
export const mayBeNear = (points, p, margin = 0.002) =>
  points.some((a, i) => {
    const b = points[i + 1] ?? a;
    return p.lat > Math.min(a.lat, b.lat) - margin && p.lat < Math.max(a.lat, b.lat) + margin
      && p.lon > Math.min(a.lon, b.lon) - margin && p.lon < Math.max(a.lon, b.lon) + margin;
  });

/**
 * Keeps one of each run of stops with the same name. The first one stays, unless it is not
 * beside the path and a later one is.
 */
export function mergeInRow(placed, besideM) {
  const kept = [];
  const dropped = [];
  for (const stop of placed) {
    const last = kept.at(-1);
    if (!last || nameKey(last.place.name) !== nameKey(stop.place.name)) kept.push(stop);
    else {
      const later = last.offset > besideM && stop.offset <= besideM;
      const [keep, drop] = later ? [stop, last] : [last, stop];
      kept[kept.length - 1] = keep;
      dropped.push({ name: drop.place.name, dropped: drop.place, kept: keep.place, metres: Math.round(haversine(keep.place, drop.place)) });
    }
  }
  return { kept, dropped };
}

/**
 * Places stops, already in riding order, on the path so that distances never decrease.
 * Returns null if no such placement exists.
 */
export function placeInOrder(points, places, gapsAt) {
  let states = [{ along: 0, cost: 0, chain: [] }];
  for (const place of places) {
    const next = [];
    for (const pass of passes(points, place, 40, gapsAt)) {
      const from = states
        .filter((s) => s.along <= pass.along + 1e-6)
        .sort((a, b) => a.cost - b.cost || a.along - b.along)[0];
      if (from) next.push({ along: pass.along, cost: from.cost + pass.offset, chain: [...from.chain, pass] });
    }
    if (!next.length) return null;
    states = next;
  }
  return states.sort((a, b) => a.cost - b.cost || a.along - b.along)[0].chain;
}

/**
 * Places stops in the order the relation lists them. If a few stops are listed out of order,
 * they are moved to where the path passes them and returned in `moved`.
 */
export function placeStops(points, places, gapsAt, maxMoved = 2) {
  const inOrder = placeInOrder(points, places, gapsAt);
  if (inOrder) return { placed: places.map((place, i) => ({ place, ...inOrder[i] })), moved: [] };
  for (let count = 1; count <= maxMoved; count++) {
    let best = null;
    for (const skip of combinations(places.length, count)) {
      // Only a stop the path passes once has an unambiguous position.
      const spots = skip.map((i) => passes(points, places[i], 40, gapsAt));
      if (spots.some((s) => s.length !== 1)) continue;
      const kept = places.filter((_, i) => !skip.includes(i));
      const chain = placeInOrder(points, kept, gapsAt);
      if (!chain) continue;
      const placed = [...kept.map((place, i) => ({ place, ...chain[i] })), ...skip.map((i, n) => ({ place: places[i], ...spots[n][0] }))];
      placed.sort((a, b) => a.along - b.along);
      const cost = chain.reduce((sum, c) => sum + c.offset, 0);
      if (!best || cost < best.cost) best = { cost, placed, moved: skip.map((i) => places[i]) };
    }
    if (best) return best;
  }
  return null;
}

function* combinations(size, count, start = 0) {
  if (count === 0) {
    yield [];
    return;
  }
  for (let i = start; i < size; i++) for (const rest of combinations(size, count - 1, i + 1)) yield [i, ...rest];
}

// ---------------------------------------------------------------- names

// Spellings seen in our own list that are clearly the same word.
const SPELLING = {
  legazpi: 'legaspi', osmenia: 'osmena', dionsio: 'dionisio', dionoso: 'dionisio',
  camelita: 'carmelite', camilita: 'carmelite', monastary: 'monastery', collegio: 'colegio',
  immaculada: 'inmaculada', cebe: 'cebu', macton: 'mactan', hopodromo: 'hipodromo', nicholas: 'nicolas',
  benidicto: 'benedicto', bridges: 'bridge', towns: 'town', cplis: 'cpils', center: 'centre', piaridel: 'plaridel',
  horizons: 'horizon', saversmart: 'savemart', technological: 'technology', philippine: 'philippines',
};
const WORDS = {
  st: 'street', ave: 'avenue', blvd: 'boulevard', brgy: 'barangay', ext: 'extension', extn: 'extension',
  sto: 'santo', gen: 'general', jr: 'junior', rd: 'road',
};
// Letters that stand for a full name on OSM stop signs.
const ACRONYMS = {
  usc: 'university of san carlos', uc: 'university of cebu', usj: 'university of san jose', up: 'university of philippines',
  cit: 'cebu institute of technology university', ctu: 'cebu technology university', swu: 'southwestern university',
  ccmc: 'cebu city medical centre', mcwd: 'metropolitan cebu water district',
};
// Acronyms our list repeats after the full name, e.g. "Commission on Audit COA".
const TRAILING_ACRONYM = /\s+(CSBT|NSO|SSS|COA|PRC|SEC|CITU|CTU|DFA|BIR)$/;
const FILLER = new Set(['the', 'of', 'de', 'la', 'and', 'campus', 'del', 'on']);
// Words that only say where or what kind of company; a missing one does not change which place is meant.
const QUALIFIERS = new Set(['cebu', 'city', 'mandaue', 'talamban', 'mactan', 'inc', 'incorporated', 'corporation', 'puj', 'junior']);
// Words shared by many places; sharing only these is not a match.
const GENERIC = new Set(['university', 'college', 'school', 'elementary', 'national', 'high', 'hospital', 'hotel', 'mall', 'hall', 'market', 'public', 'church', 'terminal', 'bus', 'barangay']);

const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Same key means the names differ only in case, punctuation, common short forms or a known misspelling. */
export function nameKey(name) {
  return plain(name)
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((word) => SPELLING[word] ?? WORDS[word] ?? word)
    .join(' ')
    .replace(/\b([a-z]) (?=[a-z]\b)/g, '$1'); // "M. J." and "MJ" are the same initials
}

function nameWords(name) {
  const words = nameKey(name.trim().replace(TRAILING_ACRONYM, '')).split(' ').flatMap((w) => (ACRONYMS[w] ? nameKey(ACRONYMS[w]).split(' ') : [w]));
  return new Set(words.filter((w) => !FILLER.has(w)));
}

/** 2 = same words, 1 = same place with an extra location word, 0 = no strong match. */
export function matchStrength(ours, theirs) {
  const a = nameWords(ours);
  const b = nameWords(theirs);
  const missing = [...a].filter((w) => !b.has(w));
  const extra = [...b].filter((w) => !a.has(w));
  if (!missing.length && !extra.length) return 2;
  if (missing.length && extra.length) return 0;
  const shared = [...a].filter((w) => b.has(w));
  const distinctive = shared.filter((w) => !QUALIFIERS.has(w) && !GENERIC.has(w));
  return shared.length >= 2 && distinctive.length >= 1 && [...missing, ...extra].every((w) => QUALIFIERS.has(w)) ? 1 : 0;
}

/** Streets are lines, so a street name does not say where a stop is. */
export const isStreetName = (name) =>
  /\b(street|avenue|boulevard|road|drive|extension|exit|highway)$/.test(nameKey(name).replace(/ \d+$/, ''));

/**
 * Finds the one place meant by our stop name among places near a path. `everywhere` is the
 * full list of places, used to spot chains.
 * Returns { place } or { reason }.
 */
export function findPlace(name, nearby, clusterMetres, everywhere = nearby) {
  if (isStreetName(name)) return { reason: 'street name, not a point' };
  if (nameWords(name).size === 1) {
    // A one-word name shared by places far apart is a chain or a common word.
    const same = everywhere.filter((place) => matchStrength(name, place.name) === 2);
    if (same.some((place) => haversine(same[0], place) > clusterMetres)) return { reason: 'one-word name with several places in the city' };
  }
  const scored = nearby.map((place) => ({ place, strength: matchStrength(name, place.name) })).filter((s) => s.strength > 0);
  if (!scored.length) return { reason: 'no strong name match near the path' };
  const top = Math.max(...scored.map((s) => s.strength));
  const best = scored.filter((s) => s.strength === top).map((s) => s.place);
  for (const a of best) {
    for (const b of best) {
      if (haversine(a, b) > clusterMetres) return { reason: `ambiguous: ${best.length} places with this name` };
    }
  }
  best.sort((a, b) => Number(b.isStop) - Number(a.isStop) || a.osmType.localeCompare(b.osmType) || a.osmId - b.osmId);
  return { place: best[0] };
}

// ---------------------------------------------------------------- grouping

/** Groups points with the same name key whose members are all within `metres` of each other. */
export function clusterByName(items, metres) {
  const clusters = [];
  for (const item of [...items].sort((a, b) => a.osmId - b.osmId)) {
    const key = nameKey(item.name);
    const home = clusters.find((c) => c.key === key && c.items.every((other) => haversine(other, item) <= metres));
    if (home) home.items.push(item);
    else clusters.push({ key, items: [item] });
  }
  return clusters;
}

const nameWithoutDirection = (name) => nameKey((name ?? '').replace(/\((inbound|outbound)\)/i, ''));

/**
 * Pairs one-direction relations of the same code into variants. Two relations pair up when each
 * starts within maxMetres of where the other ends, and they have the same name or swapped
 * from/to tags. Same-name pairs go first, then the closest.
 */
export function pairDirections(items, maxMetres) {
  const candidates = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const [a, b] = [items[i], items[j]];
      const apart = Math.max(haversine(a.end, b.start), haversine(b.end, a.start));
      const sameName = nameWithoutDirection(a.name) === nameWithoutDirection(b.name);
      const swappedTags = Boolean(a.from && a.to && a.from === b.to && a.to === b.from);
      if (apart <= maxMetres && (sameName || swappedTags)) candidates.push({ i, j, apart, sameName });
    }
  }
  candidates.sort((x, y) => Number(y.sameName) - Number(x.sameName) || x.apart - y.apart);
  const used = new Set();
  const groups = [];
  for (const { i, j } of candidates) {
    if (used.has(i) || used.has(j)) continue;
    used.add(i).add(j);
    groups.push([items[i], items[j]]);
  }
  items.forEach((item, i) => {
    if (!used.has(i)) groups.push([item]);
  });
  return groups;
}
