# Phase 2B: rebuild the route data

Status: design approved 2026-12-26. Branch: `feature/route-data`.

## Goals
- Each route variant has two directions with their own ordered stops, where the data exists.
- OpenStreetMap (OSM) is the main source.
- Fares are calculated from distance.
- The frontend shows routes from the backend, not hardcoded lists.

Out of scope: transfers, commuter verification, a new map, GPS location, visual redesign.

## Starting point (checked 2026-12-26)
- The live database (PostgreSQL 17) has 53 routes and no users, favorites or reviews.
- RLS is on for the 4 existing tables, with no policies. The backend connects as the table owner.
- "SM City" to "Colon" finds nothing: 01K, 10M and 12I list those stops only in the other order.
- Legacy distances have no source and disagree between the database and the frontend.

## Migrations

| Migration | Contents |
| --- | --- |
| V1 | The 4 current tables, matching live columns and constraint names, with RLS |
| V2 | The 53 current routes, inserted only if missing |
| V3 | New tables, vehicle type, featured order, RLS |
| V4 | Rename `23-` to `23`; favorites and reviews links with ON UPDATE CASCADE |
| V5 | Route data generated from OSM |
| V6 | Fare rates |
| V7 | Case-insensitive emails |

- The existing database is baselined at V1, as a one-time setting on the first run only.
- The Supabase run (baseline at V1, then V2 to V7) is done. Flyway is now on by default and the baseline setting is off, so new migrations run on every start.
- V1 to V7 and `afterMigrate.sql` are frozen. Every later change, also of route data, needs a new migration.
- Tests always use an embedded PostgreSQL 17, never Supabase. Test both a fresh build and an upgrade from the current tables. Then `ddl-auto=validate`.
- `flyway_schema_history` also gets RLS.
- V4 fails with an error if route `23` already exists.
- `data.sql.backup` is removed once V2 replaces it.

## Tables
- `stops`: name, aliases, latitude and longitude (nullable), OSM type and ID, source.
- `route_directions`: route, **variant name**, direction (`outbound`, `inbound`, `loop`), from/to names, path, distance in metres, source, source reference, last-verified date, review status. **Unique on route + variant + direction.** The variant name is never null, so the unique rule always applies.
- `route_stops`: direction, stop, order, distance from start (nullable). Order is unique in a direction; a stop may repeat.
- `fare_rates`: vehicle type, base fare, base km, rate per km, discount percent, effective date, source URL. The app uses the latest rate already in effect.
- `routes`: gains `vehicle_type` (default `traditional`) and `featured_order`.
- Old route columns stay in the database but are no longer used for fare, distance, stops or rating.

Review status is `needs_review`, `imported` or `verified`. The last-verified date stays empty until a person checks the route. **The "only one direction" rule applies per variant**: a variant that is not a loop and has one direction needs review.

## API
- `GET /api/routes`: summaries
- `GET /api/routes/{code}`: variants and directions, ordered stops, source, review status, estimated fare
- `GET /api/routes/popular`: the current 12, from `featured_order`
- `GET /api/routes/direct?from=&to=`: direct rides
- `GET /api/stops?query=`: place suggestions

Direct rides:
- Consider every stop whose name or alias matches, not only the first. Prefer exact matches over partial ones.
- Return the matched boarding and drop-off stop names, and the variant.
- Very short or vague input returns suggestions instead of a guess.
- Boarding must come before drop-off. Rides do not continue past the end of a loop.

## Login (Step 3)
- Emails are not case-sensitive for sign up, sign in and profile changes.
- Deactivated accounts cannot sign in, and **their existing tokens are rejected**.
- **A token for an unknown user is treated as logged out**, so public pages still work.
- Tests for both token cases.

## Decisions
| Decision | Choice |
| --- | --- |
| Discount | Applied to the rounded regular fare, then rounded to 0.25 again |
| Legacy distances | Unknown. Show the minimum fare as "from", never an exact fare |
| Paths | Stored, not returned by the API in this phase |
| Ratings | From real reviews, not the default 5.0 |
| Popular routes | Keep the current 12, stored in the database |
| Schedules and travel times | Keep, labelled "unverified" |

## Progress
| Step | Status |
| --- | --- |
| 1. Plan | Approved |
| 2. Import route data (files only) | Done after user review. No route is verified |
| 3. Backend | Done, including the approved Supabase run (baseline at V1, then V2 to V7). Tokens now identify users by id |
| 4. Frontend | Built |
| 5. Check | In progress |

## Changes after the Step 2 review
- OSM usernames are removed from the raw files.
- 04H and 04I use the OSM relations coded 04D as return trips. The real 04D stays out.
- MI05-B stays separate. MI-05A keeps its legacy stops.
- `route_stops` also has `match_method` (`osm_member`, `inferred_from_path`, `name_match`, `legacy`) and `street_name`.
- Search also covers street names and route terminals. A terminal match respects direction: board at the start, get off at the end.
- Exact matches are preferred within each direction, so 10H and 10M are still found from "SM City Cebu" through "SM City Cebu PUJ Terminal".
- "Colon" must not match "Colonnade": partial matches work on whole words.
- 10H and 10M between SM City and CIT-U are fixed test cases. If one fails because of the route data, stop and ask.
