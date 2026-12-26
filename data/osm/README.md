# OpenStreetMap data

Contains information from OpenStreetMap: [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), made available under the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). `data/generated/route-data.json` and the V5 migration are derived from it, so the same licence applies to them.

| File | What it is |
| --- | --- |
| `routes.overpassql`, `places.overpassql` | The exact queries |
| `raw/routes.json` | Public transport routes in Metro Cebu, with their roads and stops |
| `raw/places.json` | Named places, used to find stops |
| `../legacy/routes.json` | Our 53 original routes, not from OpenStreetMap |
| `fetch-info.json` | Server, fetch time, OSM data time, size and checksum of each raw file |

The raw files are the server's answer without `user`, `uid` and `changeset`. `fetch.mjs` removes these contributor fields before saving. Ids, versions and timestamps are kept. The checksums are of the saved files.

## Commands
Run from the repository root with Node 24. Nothing to install.

- Rebuild everything from the saved files, without network: `node scripts/osm/fetch.mjs --offline`
- Build only: `node scripts/osm/build.mjs`
- Check the result: `node scripts/osm/validate.mjs`
- Tests: `node --test scripts/osm/lib.test.mjs`
- Download new data (2 requests): `node scripts/osm/fetch.mjs`, then build and check again

Choices made by hand are in `scripts/osm/decisions.json`. The findings are in `docs/route-data-report.md`.

The route data is in the migration `backend/src/main/resources/db/migration/V5__route_data.sql`, which has already run on the live database. The build therefore stops, without writing anything, when its result would differ from V5. Put later changes in a new migration. `--rewrite-v5` skips this check, only to look at the difference: do not commit the result.
