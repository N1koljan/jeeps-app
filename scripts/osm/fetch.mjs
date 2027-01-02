// Downloads the raw OpenStreetMap data used by build.mjs.
//
//   node scripts/osm/fetch.mjs              download both files (2 requests)
//   node scripts/osm/fetch.mjs --only routes   download one of them (routes | places)
//   node scripts/osm/fetch.mjs --offline    no network: check the saved files and rebuild from them
//
// Data: © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OSM_DIR = path.join(ROOT, 'data/osm');
const SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const USER_AGENT = 'jeepney-route-import/1.0';
const DATASETS = ['routes', 'places'];
const ATTEMPTS_PER_SERVER = 3;
const FIRST_WAIT_MS = 30_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

function parseResponse(text) {
  const json = JSON.parse(text);
  // Overpass reports timeouts and memory limits as a "remark" in a 200 response.
  if (json.remark) throw new Error(`Overpass remark: ${json.remark}`);
  if (!json.elements?.length) throw new Error('Overpass returned no elements');
  return json;
}

// Who edited an element is not needed, so it is never saved.
export const PERSONAL_FIELDS = ['user', 'uid', 'changeset'];

/** Overpass text without the contributor fields. Only those keys of an element are removed. */
export function withoutPersonalFields(text) {
  const json = JSON.parse(text);
  for (const element of json.elements) for (const field of PERSONAL_FIELDS) delete element[field];
  return `${JSON.stringify(json, null, 1)}\n`;
}

async function download(query) {
  let lastError;
  for (const server of SERVERS) {
    let wait = FIRST_WAIT_MS;
    for (let attempt = 1; attempt <= ATTEMPTS_PER_SERVER; attempt++) {
      try {
        const response = await fetch(server, {
          method: 'POST',
          headers: { 'User-Agent': USER_AGENT, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ data: query }),
        });
        const text = await response.text();
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = parseResponse(text);
        return { text: withoutPersonalFields(text), json, server };
      } catch (error) {
        lastError = error;
        console.warn(`${server} attempt ${attempt}: ${error.message}`);
        if (attempt < ATTEMPTS_PER_SERVER) await sleep(wait);
        wait *= 2;
      }
    }
  }
  throw new Error(`All Overpass servers failed: ${lastError.message}`);
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(path.join(OSM_DIR, 'fetch-info.json'), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

async function checkSavedFiles() {
  const manifest = await readManifest();
  for (const name of DATASETS) {
    const text = await readFile(path.join(OSM_DIR, 'raw', `${name}.json`), 'utf8');
    if (sha256(text) !== manifest[name]?.sha256) throw new Error(`raw/${name}.json does not match fetch-info.json`);
    parseResponse(text);
    console.log(`${name}: saved file is intact (OSM data as of ${manifest[name].osmBaseTimestamp})`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--offline')) {
    await checkSavedFiles();
    await import('./build.mjs').then((build) => build.run());
    return;
  }
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
  if (only && !DATASETS.includes(only)) throw new Error(`--only must be one of: ${DATASETS.join(', ')}`);

  await mkdir(path.join(OSM_DIR, 'raw'), { recursive: true });
  const manifest = await readManifest();
  for (const name of only ? [only] : DATASETS) {
    const query = (await readFile(path.join(OSM_DIR, `${name}.overpassql`), 'utf8')).replaceAll('\r\n', '\n');
    const { text, json, server } = await download(query);
    await writeFile(path.join(OSM_DIR, 'raw', `${name}.json`), text);
    manifest[name] = {
      query: `${name}.overpassql`,
      querySha256: sha256(query),
      server,
      fetchedAt: new Date().toISOString(),
      osmBaseTimestamp: json.osm3s.timestamp_osm_base,
      elements: json.elements.length,
      bytes: Buffer.byteLength(text),
      sha256: sha256(text),
    };
    await writeFile(path.join(OSM_DIR, 'fetch-info.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`${name}: ${json.elements.length} elements, ${(Buffer.byteLength(text) / 1e6).toFixed(1)} MB`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
