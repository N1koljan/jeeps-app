package com.jeeps.backend.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.jeeps.backend.IntegrationTest;
import com.jeeps.backend.security.JwtUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;

class AuthApiTest extends IntegrationTest {

    @Autowired
    private JwtUtil jwtUtil;

    private JsonNode signIn(String email, int status) throws Exception {
        return call("POST", "/api/auth/signin", null, Map.of("email", email, "password", "secret123"), status);
    }

    @Test
    void emailsIgnoreCaseAndSpaces() throws Exception {
        JsonNode created = example("auth-signup", signUp("ana", "  Ana@Example.com "));
        assertThat(created.get("email").asText()).isEqualTo("ana@example.com");
        assertThat(jdbc.queryForObject("SELECT email FROM users", String.class)).isEqualTo("ana@example.com");
        assertThat(example("auth-signin", signIn("ANA@example.COM ", 200)).get("id")).isEqualTo(created.get("id"));

        JsonNode duplicate = call("POST", "/api/auth/signup", null, Map.of("username", "other", "email", "ANA@EXAMPLE.COM", "password", "secret123"), 400);
        assertThat(example("auth-duplicate", duplicate).get("error").asText()).isEqualTo("Email already exists");
    }

    @Test
    void twoSignUpsAtTheSameMomentMakeOneAccount() throws Exception {
        try (var pool = Executors.newFixedThreadPool(8)) {
            List<Callable<Integer>> tasks = java.util.stream.IntStream.range(0, 8).<Callable<Integer>>mapToObj(i -> () -> {
                Map<String, String> body = Map.of("username", "racer" + i, "email", i % 2 == 0 ? "race@example.com" : "RACE@example.com", "password", "secret123");
                return mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/auth/signup")
                        .contentType("application/json").content(json.writeValueAsString(body))).andReturn().getResponse().getStatus();
            }).toList();
            int accepted = 0;
            for (Future<Integer> f : pool.invokeAll(tasks)) {
                assertThat(f.get()).isIn(200, 400);
                if (f.get() == 200) accepted++;
            }
            assertThat(accepted).isOne();
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isOne();
    }

    /** The database refuses it even when the check in the code did not see the other account. */
    @Test
    void theDatabaseRefusesADuplicateEmailWithAClearMessage() throws Exception {
        String token = signUp("ana", "ana@example.com").get("token").asText();
        // An address that skipped the normal way in, so the check in the code does not find it.
        jdbc.update("INSERT INTO users (email, password, username) VALUES ('Ben@Example.com', 'x', 'ben')");
        JsonNode error = call("PUT", "/api/user/profile", token, Map.of("email", "ben@example.com"), 400);
        assertThat(error.get("error").asText()).isEqualTo("Email already exists");
        assertThat(jdbc.queryForObject("SELECT email FROM users WHERE username = 'ana'", String.class)).isEqualTo("ana@example.com");
    }

    @Test
    void profileChanges() throws Exception {
        String token = signUp("ana", "ana@example.com").get("token").asText();
        signUp("ben", "ben@example.com");
        example("user-profile", call("GET", "/api/user/profile", token, null, 200));
        assertThat(call("PUT", "/api/user/profile", token, Map.of("email", "BEN@example.com"), 400).get("error").asText()).isEqualTo("Email already exists");
        assertThat(call("PUT", "/api/user/profile", token, Map.of("username", "ben"), 400).get("error").asText()).isEqualTo("Username already exists");
        assertThat(call("PUT", "/api/user/profile", token, Map.of("currentPassword", "wrong-one", "newPassword", "secret456"), 400).get("error").asText()).isEqualTo("Current password is incorrect");
        assertThat(call("PUT", "/api/user/profile", token, Map.of("username", "ana2", "email", " Ana2@Example.com"), 200).get("email").asText()).isEqualTo("ana2@example.com");
        signIn("ana2@example.com", 200);
        // The old token names the old email, which nobody has now: logged out, but public pages still work.
        call("GET", "/api/user/profile", token, null, 403);
        call("GET", "/api/routes/popular", token, null, 200);
    }

    @Test
    void aDeactivatedAccountCannotSignInAndItsTokenStopsWorking() throws Exception {
        String token = signUp("ana", "ana@example.com").get("token").asText();
        call("GET", "/api/favorites", token, null, 200);
        example("user-deactivate", call("DELETE", "/api/user/account", token, null, 200));

        assertThat(example("auth-wrong", signIn("ana@example.com", 400)).get("error").asText()).isEqualTo("Invalid email or password");
        for (String url : List.of("/api/user/profile", "/api/favorites", "/api/favorites/check/10H", "/api/reviews/user/my-reviews")) call("GET", url, token, null, 403);
        call("POST", "/api/reviews", token, Map.of("routeCode", "10H", "rating", 5, "comment", "Should not be saved"), 403);
        for (String url : List.of("/api/routes", "/api/routes/10H", "/api/stops?query=colon", "/api/reviews/10H")) call("GET", url, token, null, 200);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users WHERE NOT is_active", Integer.class)).as("the account is kept").isOne();
    }

    @Test
    void anAccountWithoutAnActiveValueIsActive() throws Exception {
        String token = signUp("ana", "ana@example.com").get("token").asText();
        jdbc.update("UPDATE users SET is_active = NULL");
        signIn("ana@example.com", 200);
        call("GET", "/api/user/profile", token, null, 200);
    }

    @Test
    void unknownOrInvalidTokensCountAsLoggedOut() throws Exception {
        String unknown = jwtUtil.generateToken("nobody@example.com");
        for (String token : List.of(unknown, "not-a-token", unknown + "x")) {
            call("GET", "/api/routes/10H", token, null, 200);
            call("GET", "/api/routes/direct?from=SM%20City&to=CIT-U", token, null, 200);
            call("GET", "/api/user/profile", token, null, 403);
        }
        assertThat(example("not-signed-in", call("GET", "/api/user/profile", null, null, 403)).get("error").asText()).isEqualTo("Please sign in");
        signUp("ana", "ana@example.com"); // signing in or up also works with an old token in the header
        call("POST", "/api/auth/signin", unknown, Map.of("email", "ana@example.com", "password", "secret123"), 200);
    }

    @Test
    void invalidInputGivesTheSameKindOfError() throws Exception {
        Map<String, String> body = new HashMap<>(Map.of("username", "a", "email", "no-email", "password", "123"));
        JsonNode error = example("validation-error", call("POST", "/api/auth/signup", null, body, 400));
        assertThat(error.get("fields").size()).isEqualTo(3);
        body.putAll(Map.of("username", "long", "email", "long@example.com", "password", "x".repeat(80)));
        assertThat(call("POST", "/api/auth/signup", null, body, 400).get("error").asText()).isEqualTo("Password is too long");
        assertThat(call("GET", "/api/routes/direct?from=Colon", null, null, 400).get("error").asText()).isEqualTo("Missing parameter: to");
        assertThat(call("GET", "/api/routes/99Z", null, null, 404).get("error").asText()).isEqualTo("Route not found");
        assertThat(call("GET", "/api/routes/10H/nothing", null, null, 404).get("error").asText()).isEqualTo("Not found");
    }
}
