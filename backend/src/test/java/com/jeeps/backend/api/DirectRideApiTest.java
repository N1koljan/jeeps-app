package com.jeeps.backend.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.jeeps.backend.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.stream.StreamSupport;

import static org.assertj.core.api.Assertions.assertThat;

/** Direct rides on the real route data. */
class DirectRideApiTest extends IntegrationTest {

    private JsonNode direct(String from, String to) throws Exception {
        return get(UriComponentsBuilder.fromPath("/api/routes/direct").queryParam("from", "{from}").queryParam("to", "{to}").encode()
                .buildAndExpand(from, to).toUriString());
    }

    private static List<String> rides(JsonNode response) {
        return StreamSupport.stream(response.get("rides").spliterator(), false)
                .map(r -> r.get("routeCode").asText() + " " + r.get("direction").asText()).toList();
    }

    private static JsonNode ride(JsonNode response, String routeCode) {
        return StreamSupport.stream(response.get("rides").spliterator(), false)
                .filter(r -> r.get("routeCode").asText().equals(routeCode)).findFirst().orElseThrow();
    }

    // ---------------------------------------------------------------- the owner's own rides

    /** Boards and gets off at the same stops whatever the school is called. */
    @ParameterizedTest
    @ValueSource(strings = {"CIT", "CITU", "CIT-U", "cit-u", "Cebu Institute of Technology", "Cebu Institute of Technology - University"})
    void smCityAndCitAreLinkedBy10HAnd10MBothWays(String school) throws Exception {
        JsonNode there = direct("SM City", school);
        assertThat(rides(there)).contains("10H inbound", "10M inbound");
        JsonNode back = direct(school, "SM City");
        assertThat(rides(back)).contains("10H outbound", "10M outbound");
        for (String code : List.of("10H", "10M")) {
            assertThat(ride(there, code).get("dropOff").get("name").asText()).isEqualTo("CIT");
            assertThat(ride(there, code).get("dropOff").get("stopOrder").asInt()).isEqualTo(20);
            assertThat(ride(there, code).get("dropOff").get("exact").asBoolean()).isTrue();
            assertThat(ride(back, code).get("board").get("name").asText()).isEqualTo("CIT");
            assertThat(ride(back, code).get("board").get("stopOrder").asInt()).isEqualTo(13);
        }
    }

    @Test
    void theFullNameSmCityCebuAlsoFindsBothThroughTheTerminalStop() throws Exception {
        JsonNode response = example("direct", direct("SM City Cebu", "CIT-U"));
        assertThat(rides(response)).containsExactly("10M inbound", "10H inbound"); // exact on both sides comes first
        JsonNode h = ride(response, "10H");
        assertThat(h.get("board").get("name").asText()).isEqualTo("SM City Cebu PUJ Terminal");
        assertThat(h.get("board").get("exact").asBoolean()).isFalse();
        assertThat(h.get("distanceM").asInt()).isEqualTo(6377);
        assertThat(h.get("estimatedFare").get("regular").decimalValue()).isEqualByComparingTo("18.75"); // 14 + 2.377 * 2 = 18.754
        assertThat(h.get("estimatedFare").get("discounted").decimalValue()).isEqualByComparingTo("15.00");
        assertThat(h.get("reviewStatus").asText()).isEqualTo("imported");
        JsonNode m = ride(response, "10M");
        assertThat(m.get("board").get("matchedBy").asText()).isEqualTo("terminal");
        assertThat(m.get("exact").asBoolean()).isTrue();
    }

    // ---------------------------------------------------------------- SM City and Colon

    /** Only routes that ride on Colon Street after SM City. 10H and 10M turn off before it on this trip. */
    @ParameterizedTest
    @ValueSource(strings = {"Colon", "Colon Street", "Colon St."})
    void fromSmCityToColon(String colon) throws Exception {
        JsonNode response = direct("SM City", colon);
        assertThat(rides(response)).containsExactly("01K inbound");
        assertThat(ride(response, "01K").get("dropOff").get("streetName").asText()).isEqualTo("Colon Street");
    }

    @ParameterizedTest
    @ValueSource(strings = {"Colon", "Colon Street", "Colon St."})
    void fromColonToSmCity(String colon) throws Exception {
        JsonNode response = direct(colon, "SM City");
        assertThat(rides(response)).containsExactlyInAnyOrder("01K outbound", "10M outbound", "12I outbound");
        for (JsonNode r : response.get("rides")) assertThat(r.get("board").get("streetName").asText()).isEqualTo("Colon Street");
    }

    // ---------------------------------------------------------------- general rules

    @Test
    void anUnknownDistanceHasNoFareOnlyAMinimum() throws Exception {
        JsonNode ride = ride(direct("Colon", "SM City"), "12I");
        assertThat(ride.get("distanceM").isNull()).isTrue();
        assertThat(ride.get("estimatedFare").isNull()).isTrue();
        assertThat(ride.get("minimumFare").get("regular").decimalValue()).isEqualByComparingTo("14.00");
        assertThat(ride.get("reviewStatus").asText()).isEqualTo("needs_review");
    }

    @Test
    void aTerminalCountsOnlyWhereTheRideStartsOrEnds() throws Exception {
        JsonNode up = ride(direct("Guadalupe", "SM City"), "06H");
        assertThat(up.get("board").get("matchedBy").asText()).isEqualTo("terminal");
        assertThat(up.get("board").get("stopOrder").isNull()).isTrue();
        for (JsonNode r : direct("SM City", "Guadalupe").get("rides")) assertThat(r.get("directionTo").asText()).contains("Guadalupe");
        // 12G starts at the terminal Labangon and ends at SM: nobody can board at SM on that trip.
        assertThat(rides(direct("Labangon", "SM City"))).contains("12G outbound");
        assertThat(rides(direct("SM City", "Labangon"))).doesNotContain("12G outbound");
    }

    @Test
    void vagueOrUnknownPlacesGiveSuggestionsAndNoRides() throws Exception {
        for (String vague : List.of("SM", "C", "Gaisano", "Cebu City Mall", "school", "Colonn")) {
            JsonNode response = direct(vague, "CIT-U");
            assertThat(response.get("outcome").asText()).as(vague).isEqualTo("choose_place");
            assertThat(response.get("rides")).isEmpty();
            assertThat(response.get("toSuggestions")).isEmpty();
        }
        JsonNode response = example("direct-choose", direct("Gaisano", "CIT-U"));
        assertThat(response.get("fromSuggestions")).hasSize(10);
        assertThat(direct("SM", "CIT-U").get("fromSuggestions").findValuesAsText("name")).contains("SM City Cebu").doesNotContain("SM");
        assertThat(direct("CIT-U", "Nowhere Land").get("toSuggestions")).isEmpty();
    }

    @Test
    void noDirectRide() throws Exception {
        JsonNode response = example("direct-none", direct("Parkmall", "Plaza Housing"));
        assertThat(response.get("outcome").asText()).isEqualTo("no_direct_ride");
        assertThat(response.get("rides")).isEmpty();
    }

    @Test
    void refusesEmptyAndEqualPlaces() throws Exception {
        assertThat(call("GET", "/api/routes/direct?from=CIT-U&to=citu", null, null, 400).get("error").asText()).isEqualTo("Choose two different places");
        assertThat(call("GET", "/api/routes/direct?from=%20&to=citu", null, null, 400).get("error").asText()).isEqualTo("Enter both places");
    }

    /** A loop is one direction: a ride cannot go past its end and start again. Streets and repeated stops are tested here too. */
    @Test
    @Transactional // undone afterwards
    void ridesDoNotGoRoundALoopTwice() throws Exception {
        jdbc.execute("INSERT INTO routes (route_code, route_name) VALUES ('T1', 'Loop')");
        jdbc.execute("INSERT INTO stops (name, source) VALUES ('Xylo One', 'legacy'), ('Xylo Two', 'legacy'), ('Xylo Three', 'legacy')");
        jdbc.execute("INSERT INTO route_directions (route_id, variant_name, direction, from_name, to_name, distance_m, source, review_status) SELECT id, 'Main', 'loop', 'Xylo Gate', 'Xylo Gate', 9000, 'legacy', 'imported' FROM routes WHERE route_code = 'T1'");
        String add = "INSERT INTO route_stops (direction_id, stop_id, stop_order, distance_from_start_m, match_method) SELECT d.id, s.id, ?, ?, 'legacy' FROM route_directions d, stops s WHERE d.direction = 'loop' AND s.name = ?";
        jdbc.update(add, 1, 0, "Xylo One");
        jdbc.update(add, 2, 3000, "Xylo Two");
        jdbc.update(add, 3, 4000, "Xylo One");
        jdbc.update(add, 4, 9000, "Xylo Three");

        assertThat(direct("Xylo Three", "Xylo Two").get("outcome").asText()).isEqualTo("no_direct_ride");
        JsonNode shortest = ride(direct("Xylo One", "Xylo Three"), "T1");
        assertThat(shortest.get("board").get("stopOrder").asInt()).as("the shortest of two possible rides").isEqualTo(3);
        assertThat(shortest.get("distanceM").asInt()).isEqualTo(5000);
        assertThat(shortest.get("reviewStatus").asText()).as("a loop may have one direction").isEqualTo("imported");
    }
}
