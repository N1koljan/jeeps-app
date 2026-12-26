# JeePS

Jeepney route finder for Metro Cebu. Solo portfolio project.

## Stack
- frontend/: React 19, Vite, React Router, Tailwind
- backend/: Spring Boot 3.4, Java 21, Spring Security with JWT, JPA
- Database: Supabase PostgreSQL, used only as a database

## Commands
- Backend (from backend/): set JAVA_HOME to a JDK 21 and SPRING_PROFILES_ACTIVE=dev, then run ./mvnw spring-boot:run
- Backend tests: ./mvnw test
- Frontend (from frontend/): npm run dev, npm run build, npm run lint

## Safety rules
- Real config values live only in backend/src/main/resources/application-dev.properties, which is git-ignored. Never print, commit, or ask for them.
- Before each commit, check that staged files contain no credentials.
- Ask before pushing, before changing main, and before changing or deleting data in Supabase.
- No force-push, history rewrites, or branch deletion.
- Never delete users, favorites, or reviews.

## Working rules
- Work on a branch per phase, in small commits.
- Backend first, then frontend. docs/api.md is the API contract: update it whenever an endpoint changes.
- Change the database only through Flyway migrations once Flyway is set up. Never edit a migration that has already run.
- Report honestly what was tested, what failed, and what was not tested.

## Domain rules
- A route has separate directions, each with its own ordered stops. The return trip is not assumed to be the outbound trip reversed.
- Never invent stops, coordinates, or fares. Mark missing or doubtful data as needing review.
- Fares depend on distance ridden and vehicle type. Rates come from the database, never hardcoded in the UI.
- Route data from OpenStreetMap is under ODbL. Keep "© OpenStreetMap contributors" visible in the app and README, linked to https://www.openstreetmap.org/copyright
- Do not copy data from commutetour.com. It is for manual cross-checking only.
