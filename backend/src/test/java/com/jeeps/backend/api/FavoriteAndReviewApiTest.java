package com.jeeps.backend.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.jeeps.backend.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class FavoriteAndReviewApiTest extends IntegrationTest {

    private String ana;
    private String ben;

    @BeforeEach
    void makeUsers() throws Exception {
        ana = signUp("ana", "ana@example.com").get("token").asText();
        ben = signUp("ben", "ben@example.com").get("token").asText();
    }

    @Test
    void favoritesNeedOnlyTheCodeAndShowCurrentRouteData() throws Exception {
        // Old clients also send a name and a fare; these are ignored.
        JsonNode added = example("favorite-added", call("POST", "/api/favorites", ana, Map.of("routeCode", "10h", "routeName", "Wrong", "baseFare", "1"), 200));
        assertThat(added.get("routeCode").asText()).isEqualTo("10H");
        assertThat(added.get("routeName").asText()).isEqualTo("Bulacao - SM");
        assertThat(added.get("minimumFare").get("regular").decimalValue()).isEqualByComparingTo("14.00");

        call("POST", "/api/favorites", ana, Map.of("routeCode", "08F"), 200);
        JsonNode list = example("favorites", call("GET", "/api/favorites", ana, null, 200));
        assertThat(list).hasSize(2);
        assertThat(list.get(0).get("routeCode").asText()).isEqualTo("08F");
        assertThat(list.get(0).get("maxDistanceM").isNull()).as("unknown distance").isTrue();
        assertThat(list.get(1).get("maxDistanceM").asInt()).isEqualTo(10887);
        assertThat(call("GET", "/api/favorites", ben, null, 200)).isEmpty();

        assertThat(call("POST", "/api/favorites", ana, Map.of("routeCode", "10H"), 400).get("error").asText()).isEqualTo("Route already in favorites");
        assertThat(call("POST", "/api/favorites", ana, Map.of("routeCode", "99Z"), 404).get("error").asText()).isEqualTo("Route not found");
        assertThat(call("POST", "/api/favorites", ana, Map.of(), 400).get("error").asText()).isEqualTo("Route code is required");

        assertThat(example("favorite-check", call("GET", "/api/favorites/check/10H", ana, null, 200)).get("isFavorited").asBoolean()).isTrue();
        example("favorite-removed", call("DELETE", "/api/favorites/10H", ana, null, 200));
        assertThat(call("GET", "/api/favorites/check/10H", ana, null, 200).get("isFavorited").asBoolean()).isFalse();
        assertThat(call("DELETE", "/api/favorites/10H", ana, null, 400).get("error").asText()).isEqualTo("Route not in favorites");
    }

    @Test
    void reviewsAndRatings() throws Exception {
        assertThat(example("rating-none", get("/api/reviews/10H/rating")).get("averageRating").isNull()).isTrue();
        assertThat(get("/api/routes/10H").get("rating").isNull()).isTrue();

        JsonNode review = example("review-added", call("POST", "/api/reviews", ana, Map.of("routeCode", "10H", "rating", 5, "comment", "Quick ride to school"), 201)).get("review");
        call("POST", "/api/reviews", ben, Map.of("routeCode", "10H", "rating", 4, "comment", "Good but crowded"), 201);
        assertThat(review.get("routeName").asText()).isEqualTo("Bulacao - SM");
        assertThat(review.has("route")).as("no entity in the response").isFalse();

        example("rating", get("/api/reviews/10H/rating"));
        assertThat(get("/api/routes/10H").get("rating").asDouble()).isEqualTo(4.5);
        assertThat(get("/api/routes/10H").get("reviewCount").asInt()).isEqualTo(2);
        assertThat(example("reviews", get("/api/reviews/10H")).get("reviews")).hasSize(2);
        assertThat(example("my-reviews", call("GET", "/api/reviews/user/my-reviews", ana, null, 200)).get("reviews")).hasSize(1);
        call("GET", "/api/reviews/user/my-reviews", null, null, 403);

        String url = "/api/reviews/" + review.get("id").asLong();
        Map<String, Object> change = Map.of("rating", 3, "comment", "Slower than before");
        assertThat(example("review-not-yours", call("PUT", url, ben, change, 403)).get("message").asText()).isEqualTo("You can only update your own reviews");
        assertThat(example("review-updated", call("PUT", url, ana, change, 200)).get("review").get("rating").asInt()).isEqualTo(3);
        assertThat(call("DELETE", url, ben, null, 403).get("message").asText()).isEqualTo("You can only delete your own reviews");
        call("DELETE", url, null, null, 403);
        example("review-deleted", call("DELETE", url, ana, null, 200));
        assertThat(call("DELETE", url, ana, null, 404).get("message").asText()).isEqualTo("Review not found");

        assertThat(call("POST", "/api/reviews", ben, Map.of("routeCode", "10H", "rating", 1, "comment", "Second try here"), 400).get("message").asText()).isEqualTo("You have already reviewed this route");
        assertThat(call("POST", "/api/reviews", ben, Map.of("routeCode", "99Z", "rating", 1, "comment", "No such route"), 404).get("message").asText()).isEqualTo("Route not found");
        assertThat(call("POST", "/api/reviews", ben, Map.of("routeCode", "01K", "rating", 6, "comment", "short"), 400).get("fields").size()).isEqualTo(2);
    }
}
