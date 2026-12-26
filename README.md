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
│       │   ├── controller/          REST endpoints (/api/auth, /api/routes, ...)
│       │   ├── dto/                 Request and response objects
│       │   ├── model/               JPA entities: User, Route, Review, Favorite
│       │   ├── repository/          Spring Data repositories
│       │   ├── security/            JWT filter and Spring Security config
│       │   └── service/             Business logic
│       └── resources/
│           ├── application.properties                  Shared config (no secrets)
│           ├── application-dev.properties.example      Template for your local secrets
│           └── data.sql.backup                         Route seed data
└── frontend/                        React + Vite app (port 5173)
    └── src/
        ├── components/              Shared UI (Navbar)
        ├── constants/apiConfig.js   Backend API base URL
        ├── pages/                   One file per page
        └── services/                API calls to the backend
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

You don't create any tables yourself. The backend creates them the first time
it starts (`spring.jpa.hibernate.ddl-auto=update`).

Recommended once the tables exist: in **Table Editor**, enable Row Level
Security on `users`, `routes`, `reviews` and `favorites` without adding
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
   `http://localhost:8080/api/routes` (returns `[]` until you load the seed data).

### 3. Seed data (optional)

`backend/src/main/resources/data.sql.backup` contains the jeepney routes. It is
**not** loaded automatically (`spring.sql.init.mode=never`). Load it by hand
after the backend has started once, so the tables exist:

> **Warning:** the script starts with `DELETE FROM reviews;` and
> `DELETE FROM routes;`. It **deletes all existing routes and all reviews**
> before inserting the routes again. Do not run it on a database whose data
> you want to keep.

To load it, open the Supabase **SQL Editor**, paste the whole contents of
`data.sql.backup`, and click **Run**. It inserts 53 routes. Fares contain the
`₱` character, so copy the file as UTF-8 (any normal editor does).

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
