package com.jeeps.backend.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.jeeps.backend.IntegrationTest;
import com.jeeps.backend.repository.UserRepository;
import jakarta.servlet.Filter;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.aop.support.AopUtils;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.transaction.CannotCreateTransactionException;

import java.lang.reflect.Proxy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** What a browser gets when the server itself fails. On a real port, because MockMvc has no error page. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ExtendWith(OutputCaptureExtension.class)
class ServerFailureTest extends IntegrationTest {

    private static final String INTERNAL = "secret-database-host";
    private static final String BROKEN = "/api/routes/broken-on-purpose";

    private static volatile boolean databaseDown;

    @LocalServerPort
    private int port;

    @TestConfiguration
    static class Failures {
        /** While databaseDown is set, every call to the user repository fails as it does without a connection. */
        @Bean
        static BeanPostProcessor failingUserRepository() {
            return new BeanPostProcessor() {
                @Override
                public Object postProcessAfterInitialization(Object bean, String name) {
                    if (!(bean instanceof UserRepository)) return bean;
                    return Proxy.newProxyInstance(UserRepository.class.getClassLoader(), new Class<?>[]{UserRepository.class}, (proxy, method, args) -> {
                        if (databaseDown) throw new CannotCreateTransactionException(INTERNAL);
                        return AopUtils.invokeJoinpointUsingReflection(bean, method, args);
                    });
                }
            };
        }

        /** Fails outside the controllers, so that the container has to make the answer. Runs after Spring Security. */
        @Bean
        FilterRegistrationBean<Filter> brokenPageFilter() {
            var filter = new FilterRegistrationBean<Filter>((request, response, chain) -> {
                throw new IllegalStateException(INTERNAL);
            });
            filter.addUrlPatterns(BROKEN);
            return filter;
        }
    }

    @AfterEach
    void repairDatabase() {
        databaseDown = false;
    }

    private HttpResponse<String> send(String method, String url, String token, String body) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + url))
                .header("Origin", "http://localhost:5173").header("Content-Type", "application/json")
                .method(method, HttpRequest.BodyPublishers.ofString(body));
        if (token != null) request.header("Authorization", "Bearer " + token);
        try (HttpClient client = HttpClient.newHttpClient()) {
            HttpResponse<String> response = client.send(request.build(), HttpResponse.BodyHandlers.ofString());
            assertThat(response.headers().firstValue("Access-Control-Allow-Origin")).as("the browser may read it").contains("http://localhost:5173");
            assertThat(response.body()).doesNotContain(INTERNAL, "Exception");
            return response;
        }
    }

    @Test
    void aDatabaseFailureDoesNotSignTheUserOut(CapturedOutput output) throws Exception {
        String token = signUp("ana", "ana@example.com").get("token").asText();
        databaseDown = true;
        for (String url : List.of("/api/user/profile", "/api/routes/popular")) {
            HttpResponse<String> response = send("GET", url, token, "");
            assertThat(response.statusCode()).as(url).isEqualTo(503);
            JsonNode body = example("unavailable", json.readTree(response.body()));
            assertThat(body.get("error").asText()).isEqualTo("The service is not available right now. Please try again later.");
            assertThat(body.get("message")).isEqualTo(body.get("error"));
        }
        assertThat(output.getAll()).as("logged").contains("Could not look up the user of a token", INTERNAL).doesNotContain(token);

        assertThat(send("GET", "/api/routes/popular", null, "").statusCode()).as("no token, no lookup").isEqualTo(200);
        assertThat(send("GET", "/api/user/profile", null, "").statusCode()).isEqualTo(403);
        databaseDown = false;
        assertThat(send("GET", "/api/user/profile", token, "").statusCode()).as("the session is still good").isEqualTo(200);
    }

    @Test
    void aDatabaseFailureIsNotAWrongPassword(CapturedOutput output) throws Exception {
        signUp("ana", "ana@example.com");
        String right = "{\"email\": \"ana@example.com\", \"password\": \"secret123\"}";
        databaseDown = true;
        HttpResponse<String> failed = send("POST", "/api/auth/signin", null, right);
        assertThat(failed.statusCode()).isEqualTo(500);
        assertThat(json.readTree(failed.body()).get("error").asText()).isEqualTo("Something went wrong");
        assertThat(output.getAll()).as("logged").contains("Unexpected error", INTERNAL);

        databaseDown = false;
        assertThat(send("POST", "/api/auth/signin", null, right).statusCode()).isEqualTo(200);
        HttpResponse<String> wrong = send("POST", "/api/auth/signin", null, right.replace("secret123", "secret124"));
        assertThat(wrong.statusCode()).isEqualTo(400);
        assertThat(json.readTree(wrong.body()).get("error").asText()).isEqualTo("Invalid email or password");
    }

    @Test
    void aRealErrorIsNotTurnedIntoPleaseSignIn() throws Exception {
        HttpResponse<String> response = send("GET", BROKEN, null, "");
        assertThat(response.statusCode()).isEqualTo(500);
        assertThat(response.body()).doesNotContain("sign in");
        assertThat(send("GET", "/error", null, "").statusCode()).as("the error page is not public by itself").isEqualTo(403);
    }
}
