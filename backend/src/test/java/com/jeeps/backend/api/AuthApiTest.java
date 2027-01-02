package com.jeeps.backend.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.jeeps.backend.IntegrationTest;
import com.jeeps.backend.security.JwtUtil;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

@ExtendWith(OutputCaptureExtension.class)
class AuthApiTest extends IntegrationTest {

    @Autowired
    private JwtUtil jwtUtil;
    @Value("${jwt.secret}")
    private String jwtSecret;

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
    void theDatabaseRefusesADuplicateEmailWithAClearMessage(CapturedOutput output) throws Exception {
        String token = signUp("ana", "ana@example.com").get("token").asText();
        // An address that skipped the normal way in, so the check in the code does not find it.
        jdbc.update("INSERT INTO users (email, password, username) VALUES ('Ben@Example.com', 'x', 'ben')");
        JsonNode error = call("PUT", "/api/user/profile", token, Map.of("email", "ben@example.com"), 400);
        assertThat(error.get("error").asText()).isEqualTo("Email already exists");
        assertThat(jdbc.queryForObject("SELECT email FROM users WHERE username = 'ana'", String.class)).isEqualTo("ana@example.com");
        // The test database server prints its own log here too; only the backend's log counts.
        String backendLog = output.getAll().lines().filter(line -> !line.contains("EmbeddedPostgres")).collect(Collectors.joining("\n"));
        assertThat(backendLog).contains("users_email_lower_key").doesNotContainIgnoringCase("@example.com");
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
        signIn("ana@example.com", 400);
        assertThat(call("GET", "/api/user/profile", token, null, 200).get("email").asText()).as("the same token still works").isEqualTo("ana2@example.com");
    }

    /** Someone else may register an email that was given up. Every token must keep opening the account it was made for. */
    @Test
    void aGivenUpEmailNeverOpensAnotherAccount() throws Exception {
        JsonNode ana = signUp("ana", "ana@example.com");
        String anaToken = ana.get("token").asText();
        call("POST", "/api/favorites", anaToken, Map.of("routeCode", "10H"), 200);
        long review = call("POST", "/api/reviews", anaToken, Map.of("routeCode", "10H", "rating", 5, "comment", "Quick ride to school"), 201).get("review").get("id").asLong();
        call("PUT", "/api/user/profile", anaToken, Map.of("email", "new@example.com"), 200);

        JsonNode ben = signUp("ben", "ana@example.com");
        String benToken = ben.get("token").asText();
        assertThat(ben.get("id")).isNotEqualTo(ana.get("id"));

        assertProfile(anaToken, ana.get("id"), "ana", "new@example.com");
        assertProfile(benToken, ben.get("id"), "ben", "ana@example.com");
        assertProfile(signIn("new@example.com", 200).get("token").asText(), ana.get("id"), "ana", "new@example.com");
        assertProfile(signIn("ana@example.com", 200).get("token").asText(), ben.get("id"), "ben", "ana@example.com");

        assertThat(call("GET", "/api/favorites", anaToken, null, 200)).hasSize(1);
        assertThat(call("GET", "/api/favorites", benToken, null, 200)).isEmpty();
        assertThat(call("GET", "/api/favorites/check/10H", benToken, null, 200).get("isFavorited").asBoolean()).isFalse();
        call("DELETE", "/api/favorites/10H", benToken, null, 400);
        assertThat(call("GET", "/api/reviews/user/my-reviews", anaToken, null, 200).get("reviews")).hasSize(1);
        assertThat(call("GET", "/api/reviews/user/my-reviews", benToken, null, 200).get("reviews")).isEmpty();
        call("PUT", "/api/reviews/" + review, benToken, Map.of("rating", 1, "comment", "Not my own review"), 403);
        call("DELETE", "/api/reviews/" + review, benToken, null, 403);
        call("PUT", "/api/reviews/" + review, anaToken, Map.of("rating", 4, "comment", "Still my own review"), 200);

        call("DELETE", "/api/user/account", anaToken, null, 200);
        call("GET", "/api/user/profile", anaToken, null, 403);
        assertProfile(benToken, ben.get("id"), "ben", "ana@example.com");
    }

    private void assertProfile(String token, JsonNode id, String username, String email) throws Exception {
        JsonNode profile = call("GET", "/api/user/profile", token, null, 200);
        assertThat(profile.get("id")).isEqualTo(id);
        assertThat(profile.get("username").asText()).isEqualTo(username);
        assertThat(profile.get("email").asText()).isEqualTo(email);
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
        JsonNode user = signUp("ana", "ana@example.com");
        String id = user.get("id").asText();
        String good = user.get("token").asText();
        Date later = new Date(System.currentTimeMillis() + 60_000);
        Date earlier = new Date(System.currentTimeMillis() - 60_000);
        call("GET", "/api/user/profile", token(jwtSecret, id, 2, later), null, 200); // the tokens below differ from this good one in one thing each

        String unknown = jwtUtil.generateToken(Long.MAX_VALUE);
        String[] parts = good.split("\\.");
        String otherId = Base64.getUrlEncoder().withoutPadding().encodeToString(("{\"ver\":2,\"sub\":\"1\",\"exp\":" + later.getTime() / 1000 + "}").getBytes());
        String unsigned = Jwts.builder().claim("ver", 2).setSubject(id).setExpiration(later).compact();
        Map<String, String> tokens = new LinkedHashMap<>();
        tokens.put("old format with an email", token(jwtSecret, "ana@example.com", null, later));
        tokens.put("old format with the id of a real user", token(jwtSecret, id, null, later));
        tokens.put("another version", token(jwtSecret, id, 1, later));
        tokens.put("new version with an email", token(jwtSecret, "ana@example.com", 2, later));
        tokens.put("no subject", token(jwtSecret, null, 2, later));
        tokens.put("unknown id", unknown);
        tokens.put("expired", token(jwtSecret, id, 2, earlier));
        tokens.put("signed with another secret", token("another-secret-another-secret-another-secret", id, 2, later));
        tokens.put("changed content", parts[0] + "." + otherId + "." + parts[2]);
        tokens.put("changed signature", parts[0] + "." + parts[1] + "." + (parts[2].startsWith("A") ? "B" : "A") + parts[2].substring(1));
        tokens.put("not signed", unsigned);
        tokens.put("not a token", "not-a-token");
        tokens.put("empty", "");
        for (var entry : tokens.entrySet()) {
            String token = entry.getValue();
            assertThatCode(() -> {
                call("GET", "/api/routes/10H", token, null, 200);
                call("GET", "/api/routes/direct?from=SM%20City&to=CIT-U", token, null, 200);
                for (String url : List.of("/api/user/profile", "/api/favorites", "/api/reviews/user/my-reviews")) call("GET", url, token, null, 403);
                call("DELETE", "/api/user/account", token, null, 403);
            }).as(entry.getKey()).doesNotThrowAnyException();
        }
        signIn("ana@example.com", 200); // nothing above deactivated the account
        assertThat(example("not-signed-in", call("GET", "/api/user/profile", null, null, 403)).get("error").asText()).isEqualTo("Please sign in");
        // Signing in also works with a useless token in the header.
        call("POST", "/api/auth/signin", unknown, Map.of("email", "ana@example.com", "password", "secret123"), 200);
    }

    private static String token(String secret, String subject, Integer version, Date expires) {
        JwtBuilder token = Jwts.builder().setSubject(subject).setExpiration(expires);
        if (version != null) token.claim("ver", version);
        return token.signWith(Keys.hmacShaKeyFor(secret.getBytes())).compact();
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
