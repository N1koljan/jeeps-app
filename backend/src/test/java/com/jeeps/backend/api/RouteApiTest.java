package com.jeeps.backend.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.jeeps.backend.IntegrationTest;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.stream.StreamSupport;

import static org.assertj.core.api.Assertions.assertThat;

class RouteApiTest extends IntegrationTest {

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    private static List<String> texts(JsonNode list, String field) {
        return StreamSupport.stream(list.spliterator(), false).map(n -> n.get(field).asText()).toList();
    }

    @Test
    void listsAllRoutesWithoutAQueryPerRoute() throws Exception {
        Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        statistics.setStatisticsEnabled(true);
        statistics.clear();
        JsonNode routes = get("/api/routes");
        assertThat(statistics.getPrepareStatementCount()).isLessThanOrEqualTo(4);
        statistics.clear();
        get("/api/routes/10H");
        assertThat(statistics.getPrepareStatementCount()).isLessThanOrEqualTo(7);
        statistics.setStatisticsEnabled(false);

        assertThat(routes).hasSize(53);
        assertThat(texts(routes, "routeCode")).contains("23").doesNotContain("23-");
        assertThat(texts(routes, "reviewStatus")).containsOnly("needs_review", "imported");
        assertThat(texts(routes, "reviewStatus").stream().filter("needs_review"::equals)).hasSize(36);
        assertThat(texts(routes, "scheduleVerified")).containsOnly("false");
        assertThat(texts(routes, "rating")).containsOnly("null");
        example("routes", json.createArrayNode().add(routes.get(0)));
    }

    @Test
    void popularRoutesKeepTheirOrder() throws Exception {
        assertThat(texts(get("/api/routes/popular"), "routeCode"))
                .containsExactly("01K", "03B", "04L", "06H", "10H", "12L", "13B", "20A", "22D", "22I", "62B", "MI-02B");
    }

    @Test
    void searchAndSuggestions() throws Exception {
        assertThat(texts(get("/api/routes/search?query=%20bulacao"), "routeCode")).containsExactly("10F", "10H", "10M");
        assertThat(texts(get("/api/routes/search?query=10h"), "routeCode")).containsExactly("10H");
        assertThat(get("/api/routes/search?query=%25")).as("% is not a wildcard").isEmpty();
        assertThat(get("/api/routes/suggestions?query=labangon")).hasSize(4);
        assertThat(example("route-suggestions", get("/api/routes/suggestions?query=bula"))).hasSize(3);
        assertThat(get("/api/routes/suggestions?query=a")).hasSize(5);
        call("GET", "/api/routes/search?query=" + "a".repeat(101), null, null, 400);
    }

    @Test
    void routeDetailsHaveOrderedStopsPerDirection() throws Exception {
        JsonNode route = example("route-10H", get("/api/routes/10h"));
        assertThat(route.get("routeCode").asText()).isEqualTo("10H");
        assertThat(route.get("attribution").asText()).contains("© OpenStreetMap contributors");
        assertThat(route.get("fareRate").get("baseFare").decimalValue()).isEqualByComparingTo("14");
        JsonNode variant = route.get("variants").get(0);
        assertThat(variant.get("name").asText()).isEqualTo("Main");
        assertThat(variant.get("reviewStatus").asText()).isEqualTo("imported");
        assertThat(texts(variant.get("directions"), "direction")).containsExactly("outbound", "inbound");
        JsonNode inbound = variant.get("directions").get(1);
        assertThat(inbound.get("distanceM").asInt()).isEqualTo(10887);
        assertThat(inbound.get("fullTripFare").get("regular").decimalValue()).isEqualByComparingTo("27.75"); // 14 + 6.887 * 2 = 27.774
        assertThat(inbound.get("lastVerifiedAt").isNull()).isTrue();
        assertThat(inbound.has("path")).isFalse();
        assertThat(texts(inbound.get("stops"), "order")).containsExactlyElementsOf(java.util.stream.IntStream.rangeClosed(1, 32).mapToObj(String::valueOf).toList());
        assertThat(texts(inbound.get("stops"), "name")).startsWith("SM City Cebu PUJ Terminal").endsWith("UC Pardo");
    }

    @Test
    void routeDetailsShowVariantsAndWhatIsUnknown() throws Exception {
        JsonNode variants = get("/api/routes/MI-04A").get("variants");
        assertThat(texts(variants, "name")).containsExactly("Tamiya-Parkmall", "Tamiya-SM City JMall");
        assertThat(variants.get(0).get("directions")).hasSize(2);
        assertThat(variants.get(1).get("directions")).hasSize(2);

        JsonNode legacy = get("/api/routes/08F");
        assertThat(legacy.get("source").asText()).isEqualTo("legacy");
        assertThat(legacy.get("reviewStatus").asText()).isEqualTo("needs_review");
        JsonNode direction = legacy.get("variants").get(0).get("directions").get(0);
        assertThat(direction.get("distanceM").isNull()).isTrue();
        assertThat(direction.get("fullTripFare").isNull()).isTrue();
        assertThat(legacy.get("minimumFare").get("regular").decimalValue()).isEqualByComparingTo("14");
        assertThat(texts(get("/api/routes/22I").get("variants"), "reviewStatus")).as("one direction only").containsExactly("needs_review");
    }

    @Test
    void placeSuggestions() throws Exception {
        assertThat(texts(example("stops", get("/api/stops?query=colon")), "name")).contains("Colon Street", "Colon Obelisk", "Colonnade Mall");
        JsonNode cit = get("/api/stops?query=cit-u");
        assertThat(cit.get(0).get("name").asText()).isEqualTo("CIT");
        assertThat(texts(get("/api/stops?query=sm"), "name")).contains("SM City Cebu");
        assertThat(get("/api/stops?query=%20")).isEmpty();
        assertThat(get("/api/stops?query=zzzz")).isEmpty();
    }
}
