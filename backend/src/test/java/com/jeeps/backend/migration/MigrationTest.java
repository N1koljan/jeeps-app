package com.jeeps.backend.migration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jeeps.backend.BackendApplication;
import com.jeeps.backend.TestDatabase;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.FlywayException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.support.EncodedResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ScriptUtils;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Runs the real migrations on a new database and on a copy of the live one. A lock that never ends fails by the timeout. */
@Timeout(180)
class MigrationTest {

    private static final List<String> OLD_TABLES = List.of("users", "routes", "favorites", "reviews");

    private String url;
    private JdbcTemplate db;

    @BeforeEach
    void createDatabase() {
        url = TestDatabase.createEmpty();
        db = TestDatabase.connect(url);
    }

    @Test
    void buildsANewDatabase() {
        startBackend("--spring.flyway.enabled=true").close(); // Hibernate validates the entities while starting

        assertThat(db.queryForObject("SHOW server_version", String.class)).startsWith("17.");
        assertThat(versions()).containsExactly("1 SQL", "2 SQL", "3 SQL", "4 SQL", "5 SQL", "6 SQL", "7 SQL");
        assertRouteData();
        assertThat(count("routes WHERE base_fare IS NOT NULL OR distance IS NOT NULL OR stops IS NOT NULL OR rating IS NOT NULL OR total_stops IS NOT NULL")).isZero();
        assertRowLevelSecurity();
    }

    @Test
    void upgradesACopyOfTheLiveDatabaseWithoutLosingAnything() throws Exception {
        createLiveCopy();
        addSampleUsers();
        Map<String, Object> before = snapshot();
        Object idCounter = db.queryForObject("SELECT last_value FROM routes_id_seq", Long.class);

        startBackend("--spring.flyway.enabled=true", "--spring.flyway.baseline-on-migrate=true").close();

        assertThat(versions()).containsExactly("1 BASELINE", "2 SQL", "3 SQL", "4 SQL", "5 SQL", "6 SQL", "7 SQL");
        Map<String, Object> after = snapshot();
        assertThat(after).as("only the code 23- and the letter case and spaces of emails changed").isEqualTo(before);
        assertThat(db.queryForObject("SELECT last_value FROM routes_id_seq", Long.class)).as("V2 did not use any id").isEqualTo(idCounter);
        assertThat(db.queryForList("SELECT route_code FROM favorites ORDER BY id", String.class)).containsExactly("23", "10H", "23");
        assertThat(db.queryForList("SELECT route_code FROM reviews ORDER BY id", String.class)).containsExactly("23", "01K");
        assertThat(count("routes WHERE route_code = '23-'")).isZero();
        assertThat(db.queryForList("SELECT email FROM users ORDER BY id", String.class)).containsExactly("ana@example.com", "ben@example.com", "carla@example.com");
        assertRouteData();
        assertRowLevelSecurity();

        startBackend("--spring.flyway.enabled=true").close(); // the next start has nothing to do
        assertThat(versions()).hasSize(7);
    }

    /** Version 2 alone: the live routes stay exactly as they are, ids included. */
    @Test
    void version2ChangesNothingOnTheLiveDatabase() throws Exception {
        createLiveCopy();
        List<Map<String, Object>> before = db.queryForList("SELECT * FROM routes ORDER BY id");
        flyway().baselineOnMigrate(true).target("2").load().migrate();
        assertThat(db.queryForList("SELECT * FROM routes ORDER BY id")).isEqualTo(before);
        assertThat(db.queryForObject("SELECT last_value FROM routes_id_seq", Long.class)).isEqualTo(53);
    }

    @Test
    void stopsWhenRoute23AlreadyExists() throws Exception {
        createLiveCopy();
        db.update("INSERT INTO routes (route_code, route_name) VALUES ('23', 'Another route')");
        assertStopsAt("3", "route 23 already exists");
        assertThat(count("routes WHERE route_code IN ('23', '23-')")).isEqualTo(2);
        assertThat(count("pg_constraint WHERE conname = 'favorites_route_code_fkey'")).as("version 4 was undone").isZero();
        assertThat(count("pg_constraint WHERE conname = 'fk89m2oxtoswnv5sm5mwxu2kjf8' AND confupdtype = 'a'")).as("the old link is still there").isOne();
    }

    @Test
    void stopsWhenAFavoriteHasNoRoute() throws Exception {
        createLiveCopy();
        addSampleUsers();
        db.update("INSERT INTO favorites (route_code, route_name, user_id) VALUES ('99Z', 'Gone', 1)");
        assertStopsAt("3", "favorites_route_code_fkey");
        assertThat(count("favorites")).isEqualTo(4);
        assertThat(count("routes WHERE route_code = '23-'")).isOne();
    }

    @Test
    void stopsWhenTwoAccountsShareAnEmail() throws Exception {
        createLiveCopy();
        addSampleUsers();
        db.update("INSERT INTO users (email, password, username) VALUES ('ANA@example.com ', 'x', 'ana2')");
        List<Map<String, Object>> before = db.queryForList("SELECT * FROM users ORDER BY id");
        assertStopsAt("6", "1 email(s) are used by more than one account");
        assertThat(db.queryForList("SELECT * FROM users ORDER BY id")).isEqualTo(before);
        assertThat(count("pg_indexes WHERE indexname = 'users_email_lower_key'")).isZero();
    }

    @Test
    void doesNotTouchTheOldDatabaseWhileFlywayIsOff() throws Exception {
        createLiveCopy();
        assertThatThrownBy(() -> startBackend("--spring.flyway.enabled=false")).hasStackTraceContaining("missing table");
        assertThat(db.queryForList("SELECT tablename FROM pg_tables WHERE schemaname = 'public'", String.class)).containsExactlyInAnyOrderElementsOf(OLD_TABLES);
    }

    @Test
    void refusesAnOldDatabaseWithoutTheOneTimeBaseline() throws Exception {
        createLiveCopy();
        assertThatThrownBy(() -> flyway().load().migrate()).isInstanceOf(FlywayException.class).hasMessageContaining("non-empty schema");
        assertThat(count("pg_tables WHERE schemaname = 'public'")).isEqualTo(4);
    }

    /** A new project can hold something other than tables, such as a function. README.md explains these settings. */
    @Test
    void buildsANewDatabaseThatIsNotCompletelyEmpty() {
        db.execute("CREATE FUNCTION helper() RETURNS integer LANGUAGE sql AS 'SELECT 1'");
        startBackend("--spring.flyway.enabled=true", "--spring.flyway.baseline-on-migrate=true", "--spring.flyway.baseline-version=0").close();
        assertThat(versions()).startsWith("0 BASELINE", "1 SQL").endsWith("7 SQL");
        assertRouteData();
    }

    @Test
    void theTableRulesRefuseWrongData() {
        flyway().load().migrate();
        for (String wrong : List.of(
                "UPDATE route_directions SET direction = 'up'",
                "UPDATE route_directions SET review_status = 'checked'",
                "UPDATE route_directions SET review_status = 'verified'",
                "UPDATE route_stops SET match_method = 'guess'",
                "UPDATE stops SET source = 'other'",
                "UPDATE routes SET vehicle_type = 'bus'",
                "INSERT INTO route_directions (route_id, variant_name, direction, from_name, to_name, source, review_status) SELECT route_id, variant_name, direction, 'a', 'b', 'osm', 'imported' FROM route_directions LIMIT 1",
                "INSERT INTO route_stops (direction_id, stop_id, stop_order, match_method) SELECT direction_id, stop_id, stop_order, match_method FROM route_stops LIMIT 1",
                "INSERT INTO users (email, password, username) VALUES ('a@b.c', 'x', 'a'), ('A@b.c', 'x', 'b')",
                "DELETE FROM routes")) {
            assertThatThrownBy(() -> db.update(wrong)).as(wrong).isInstanceOf(org.springframework.dao.DataAccessException.class);
        }
    }

    // ---------------------------------------------------------------- helpers

    /** The real application, with command-line arguments that no environment variable can override. */
    private ConfigurableApplicationContext startBackend(String... extra) {
        String[] args = {"--spring.profiles.active=test", "--server.port=0", "--spring.datasource.url=" + url,
                "--spring.datasource.username=postgres", "--spring.datasource.password=postgres"};
        String[] all = java.util.stream.Stream.concat(java.util.Arrays.stream(args), java.util.Arrays.stream(extra)).toArray(String[]::new);
        return new SpringApplicationBuilder(BackendApplication.class).run(all);
    }

    private org.flywaydb.core.api.configuration.FluentConfiguration flyway() {
        return Flyway.configure().dataSource(url, "postgres", "postgres").baselineVersion("1");
    }

    private void assertStopsAt(String lastVersion, String message) {
        assertThatThrownBy(() -> flyway().baselineOnMigrate(true).load().migrate()).hasMessageContaining(message);
        assertThat(db.queryForObject("SELECT version FROM flyway_schema_history WHERE success ORDER BY installed_rank DESC LIMIT 1", String.class)).isEqualTo(lastVersion);
        assertThat(count("flyway_schema_history WHERE NOT success")).isZero();
    }

    /** The live tables and their 53 routes, as they are before Flyway. */
    private void createLiveCopy() throws Exception {
        try (var connection = db.getDataSource().getConnection()) {
            ScriptUtils.executeSqlScript(connection, new EncodedResource(new ClassPathResource("db/migration/V1__current_schema.sql"), StandardCharsets.UTF_8));
        }
        JsonNode routes = new ObjectMapper().readTree(Path.of("../data/legacy/routes.json").toFile()).get("routes");
        assertThat(routes).hasSize(53);
        for (JsonNode r : routes) {
            db.update("INSERT INTO routes (route_code, route_name, area, base_fare, distance, travel_time, schedule, total_stops, stops, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    r.get("route_code").asText(), r.get("route_name").asText(), r.get("area").asText(), r.get("base_fare").asText(), r.get("distance").asText(),
                    r.get("travel_time").asText(), r.get("schedule").asText(), r.get("total_stops").asInt(), r.get("stops").toString(), r.get("rating").asDouble());
        }
    }

    private void addSampleUsers() {
        db.update("INSERT INTO users (email, password, username, is_active, created_at) VALUES ('Ana@Example.com', 'hash1', 'Ana', true, now()), (' ben@example.com ', 'hash2', 'ben', false, now()), ('carla@example.com', 'hash3', 'carla', NULL, NULL)");
        db.update("INSERT INTO favorites (route_code, route_name, base_fare, user_id, created_at) VALUES ('23-', 'Parkmall', '13', 1, now()), ('10H', 'Bulacao - SM', NULL, 1, now()), ('23-', 'Parkmall', NULL, 2, now())");
        db.update("INSERT INTO reviews (route_code, user_id, user_name, rating, comment, created_at) VALUES ('23-', 1, 'Ana', 4, 'A good ride to Mactan', now()), ('01K', 3, 'carla', 2, 'Too many stops here', now())");
    }

    /** Every old column of every old row, with the two changes that are meant to happen already applied. */
    private Map<String, Object> snapshot() {
        Map<String, Object> rows = new TreeMap<>();
        for (String table : OLD_TABLES) {
            List<Map<String, Object>> all = db.queryForList("SELECT * FROM " + table + " ORDER BY id");
            for (Map<String, Object> row : all) {
                row.computeIfPresent("route_code", (k, v) -> v.equals("23-") ? "23" : v);
                row.computeIfPresent("email", (k, v) -> v.toString().trim().toLowerCase());
                row.remove("vehicle_type");
                row.remove("featured_order");
            }
            rows.put(table, all);
        }
        return rows;
    }

    private void assertRouteData() {
        assertThat(count("routes")).isEqualTo(53);
        assertThat(count("routes WHERE vehicle_type = 'traditional'")).isEqualTo(53);
        assertThat(count("stops")).isEqualTo(522);
        assertThat(count("route_directions")).isEqualTo(97);
        assertThat(count("route_stops")).isEqualTo(2043);
        assertThat(count("fare_rates")).isEqualTo(2);
        assertThat(count("route_directions WHERE review_status = 'verified' OR last_verified_at IS NOT NULL")).isZero();
        assertThat(db.queryForList("SELECT route_code FROM routes WHERE featured_order IS NOT NULL ORDER BY featured_order", String.class))
                .containsExactly("01K", "03B", "04L", "06H", "10H", "12L", "13B", "20A", "22D", "22I", "62B", "MI-02B");
    }

    /** Including Flyway's own table, and without any policy. */
    private void assertRowLevelSecurity() {
        assertThat(db.queryForList("SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity", String.class)).isEmpty();
        assertThat(count("pg_tables WHERE schemaname = 'public'")).isEqualTo(9);
        assertThat(count("pg_policies")).isZero();
    }

    private List<String> versions() {
        return db.queryForList("SELECT version || ' ' || type FROM flyway_schema_history WHERE success ORDER BY installed_rank", String.class);
    }

    private int count(String from) {
        return db.queryForObject("SELECT count(*) FROM " + from, Integer.class);
    }
}
