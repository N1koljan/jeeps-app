package com.jeeps.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

/** The whole backend on an embedded database that Flyway built from nothing, with the real route data. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class IntegrationTest {

    private static final String DATABASE = TestDatabase.createEmpty();

    @Autowired
    protected MockMvc mvc;
    @Autowired
    protected ObjectMapper json;
    @Autowired
    protected JdbcTemplate jdbc;

    /** Stronger than environment variables and property files, so no test can reach another database. */
    @DynamicPropertySource
    static void useEmbeddedDatabase(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> DATABASE);
        registry.add("spring.datasource.username", () -> "postgres");
        registry.add("spring.datasource.password", () -> "postgres");
        registry.add("spring.flyway.enabled", () -> "true");
    }

    @BeforeEach
    void removeUserData() {
        jdbc.execute("TRUNCATE reviews, favorites, users");
    }

    /** @param status the expected HTTP status */
    protected JsonNode call(String method, String url, String token, Object body, int status) throws Exception {
        MockHttpServletRequestBuilder request = request(method, java.net.URI.create(url));
        if (token != null) request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        if (body != null) request.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        MockHttpServletResponse response = mvc.perform(request).andReturn().getResponse();
        String text = response.getContentAsString(StandardCharsets.UTF_8);
        assertThat(response.getStatus()).as("%s %s: %s", method, url, text).isEqualTo(status);
        return json.readTree(text);
    }

    protected JsonNode get(String url) throws Exception {
        return call("GET", url, null, null, 200);
    }

    protected JsonNode signUp(String username, String email) throws Exception {
        return call("POST", "/api/auth/signup", null, Map.of("username", username, "email", email, "password", "secret123"), 200);
    }

    /** Keeps a real response in target/api-examples, the source of the examples in docs/api.md. */
    protected JsonNode example(String name, JsonNode body) throws Exception {
        Path file = Path.of("target/api-examples", name + ".json");
        Files.createDirectories(file.getParent());
        Files.writeString(file, json.writerWithDefaultPrettyPrinter().writeValueAsString(body));
        return body;
    }
}
