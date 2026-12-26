# JeePS

JeePS is a web app for finding and comparing jeepney routes in Cebu. Users can
browse and search routes, see stops, fares and a route map, get route
suggestions between two places, save favorites, and write reviews.

## Tech stack

| Part     | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Frontend | React 19, Vite 7, Tailwind CSS, React Router, Axios              |
| Backend  | Java 21, Spring Boot 3.4 (Web, Data JPA, Security, Validation), JWT (jjwt) |
| Database | PostgreSQL, hosted on Supabase                                   |
| Build    | npm (frontend), Maven via the included wrapper (backend)          |

## Folder structure

```
jeeps-app/
├── backend/                         Spring Boot API (port 8080)
│   ├── mvnw, mvnw.cmd, .mvn/        Maven wrapper (no Maven install needed)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/jeeps/backend/
│       │   ├── config/              Clock set to Philippine time
│       │   ├── controller/          REST endpoints (/api/auth, /api/routes, ...)
│       │   ├── dto/                 Request and response objects
│       │   ├── exception/           One error format for the whole API
│       │   ├── model/               JPA entities: User, Favorite, Review, Route,
│       │   │                        RouteDirection, RouteStop, Stop, FareRate
│       │   ├── repository/          Spring Data repositories
│       │   ├── security/            JWT filter and Spring Security config
│       │   └── service/             Business logic: login, fares, place search, direct rides
│       └── resources/
│           ├── application.properties                  Shared config (no secrets)
│           ├── application-dev.properties.example      Template for your local secrets
│           └── db/migration/                           Flyway migrations: tables and route data
├── data/                            Route data sources and generated route data
├── docs/                            API contract (api.md), plans, route data report
├── scripts/osm/                     Builds the route data from OpenStreetMap
└── frontend/                        React + Vite app (port 5173)
    └── src/
        ├── components/
        │   ├── common/              Messages and the sign-in dialog
        │   ├── layout/              Navbar, page header and page layout
        │   └── routes/              Route cards, rides, stops, fares, map and reviews
        ├── constants/               Backend API base URL and Google map links
        ├── hooks/                   Loading data, the session and short messages
        ├── pages/                   One file per page
        ├── services/                API calls to the backend and the stored session
        └── utils/                   Text for distances, fares, places and routes
```

## Prerequisites

- **Java 21** (JDK). `pom.xml` sets `java.version` to 21.
- A **Supabase** project (free tier is fine). The app uses only its PostgreSQL
  database; login is handled by the backend with Spring Security and JWT.
- **Node.js 20.19+ or 22.12+** (required by Vite 7) and npm.

Maven itself is not required: use the wrapper in `backend/`.

## Setup

### 1. Database (Supabase)

1. Create a project at [supabase.com](https://supabase.com) and note the
   database password you set.
2. Open **Connect** in the project and choose **Session pooler**. It works on
   IPv4 networks, unlike the direct connection. From it you need the host, the
   port (`5432`) and the user (`postgres.<project-ref>`).
3. Build the JDBC URL from those values:

   ```
   jdbc:postgresql://<pooler-host>:5432/postgres?sslmode=require
   ```

You don't create any tables yourself. Flyway creates them, with the 53 routes,
their stops and the fares, when the backend starts
(see [Database migrations](#3-database-migrations)).

The migrations also turn on Row Level Security for every table, without
policies. This blocks access through Supabase's public Data API. The backend
connects as the table owner, so it is not affected.

### 2. Backend

1. **Create your local config.** Copy the template and fill in your values:

   ```bash
   cd backend/src/main/resources
   cp application-dev.properties.example application-dev.properties
   ```

   In `application-dev.properties` set:

   - `DB_URL`: the JDBC URL from step 1.
   - `DB_USERNAME`: the session pooler user, `postgres.<project-ref>`.
   - `DB_PASSWORD`: your Supabase database password.
   - `JWT_SECRET`: a long random string, at least 32 characters. For example,
     generate one with `openssl rand -base64 48`.

   `application-dev.properties` is git-ignored. Never commit it. Instead of the
   file, you can also set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` and `JWT_SECRET` as
   environment variables.

2. **Run the backend with the `dev` profile** from the `backend/` folder:

   macOS / Linux:

   ```bash
   cd backend
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```

   Windows (Command Prompt):

   ```bat
   cd backend
   mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
   ```

   Windows (PowerShell):

   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
   ```

   Or, in your IDE, run `BackendApplication.java` with the active profile set
   to `dev` (IntelliJ: Run Configuration → Active profiles; Eclipse/STS/VS
   Code: program argument `--spring.profiles.active=dev`).

3. The API runs on `http://localhost:8080`. Check it with
   `http://localhost:8080/api/routes`. The endpoints are described in
   [docs/api.md](docs/api.md).

### 3. Database migrations

The tables and the route data are in `backend/src/main/resources/db/migration`.
Flyway runs what is missing every time the backend starts, and never deletes
users, favorites or reviews. A new, empty database needs no extra step.

**Database from before Flyway (once):** make a backup, then start the backend
one time with this command from `backend`. It records the old tables as version 1 and runs the
later versions. Start normally after that.

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev" "-Dspring-boot.run.arguments=--spring.flyway.baseline-on-migrate=true"
```

If Flyway says the schema is not empty although you made no tables, use the same
command once with `--spring.flyway.baseline-version=0` added after a space,
inside the last quotes.

Never edit a migration that has run. Add a new one instead.

### Tests

```bash
cd backend
./mvnw test
```

The tests start their own PostgreSQL 17 on your computer (downloaded by Maven)
and never use your Supabase database. The route data scripts have their own
tests: see [data/osm/README.md](data/osm/README.md).

### 4. Frontend

```bash
cd frontend
npm ci
npm run dev
```

The app runs on `http://localhost:5173` and calls the backend at
`http://localhost:8080/api` (set in `frontend/src/constants/apiConfig.js`).
The backend only accepts browser requests from `http://localhost:5173` (CORS).

To make a production build: `npm run build` (output in `frontend/dist/`).

## Route data

Stops, paths and distances come from OpenStreetMap:
[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
No route has been checked on the road yet. See
[docs/route-data-report.md](docs/route-data-report.md) for what is missing or doubtful.
Fares are estimates.
