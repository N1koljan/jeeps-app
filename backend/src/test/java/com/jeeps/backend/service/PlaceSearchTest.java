package com.jeeps.backend.service;

import com.jeeps.backend.service.PlaceName.Match;
import com.jeeps.backend.service.PlaceSearch.Kind;
import com.jeeps.backend.service.PlaceSearch.Place;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

class PlaceSearchTest {

    @ParameterizedTest
    @CsvSource({
            "CIT-U, CITU, EXACT",
            "cit u, CIT-U, EXACT",
            "Colon St., Colon Street, EXACT",
            "osmena blvd, Osmeña Boulevard, EXACT",
            "MJ Cuenco, M.J. Cuenco, EXACT",
            "Doctors Hospital, Cebu Doctors' Hospital, PARTIAL",
            "Colon, Metro Colon, PARTIAL",
            "Colon, Colon Street, PARTIAL",
            "SM City Cebu, SM City Cebu PUJ Terminal, PARTIAL",
            "Lapulapu, Lapu-Lapu City Hall, PARTIAL",
            "Colon, Colonnade Mall, PREFIX",
            "Colonnade, Colon, NONE",
            "olon, Colon, NONE",
            "City SM, SM City Cebu, NONE",
            "?!, Colon, NONE",
    })
    void comparesNames(String typed, String place, Match expected) {
        assertThat(PlaceName.of(typed).match(PlaceName.of(place))).isEqualTo(expected);
    }

    private static Place stop(long id, String name) {
        return new Place(Kind.STOP, name, name, id);
    }

    private static List<String> resolve(String typed, List<Place> places) {
        return PlaceSearch.resolve(typed, places).stream().map(f -> f.place().name()).toList();
    }

    @Test
    void findsEveryMatchAndNotOnlyTheFirst() {
        assertThat(resolve("SM City", List.of(stop(1, "SM City Cebu"), stop(2, "Colon"), stop(3, "SM City JMall")))).containsExactly("SM City Cebu", "SM City JMall");
    }

    @Test
    void shortTextIsNotGuessed() {
        assertThat(resolve("SM", List.of(stop(1, "SM"), stop(2, "SM City Cebu")))).isEmpty();
        assertThat(resolve("CIT", List.of(stop(1, "CIT")))).containsExactly("CIT");
    }

    @Test
    void generalWordsMustMatchAWholeName() {
        List<Place> places = List.of(stop(1, "University of Cebu"), stop(2, "University of Cebu Medical Center"), stop(3, "Cebu City Hall"));
        assertThat(resolve("University of Cebu", places)).containsExactly("University of Cebu");
        assertThat(resolve("Cebu City", places)).isEmpty();
    }

    @Test
    void tooManyPlacesAreNotGuessed() {
        List<Place> eight = IntStream.range(0, 8).mapToObj(i -> stop(i, "Gaisano " + i)).toList();
        List<Place> nine = IntStream.range(0, 9).mapToObj(i -> stop(i, "Gaisano " + i)).toList();
        assertThat(resolve("Gaisano", eight)).hasSize(8);
        assertThat(resolve("Gaisano", nine)).isEmpty();
        assertThat(PlaceSearch.suggest("Gaisano", nine)).hasSize(9);
    }

    @Test
    void suggestsTheBestMatchesFirstAndEachNameOnce() {
        List<Place> places = List.of(stop(1, "Colonnade Mall"), stop(2, "Metro Colon"), stop(3, "Colon"), new Place(Kind.END, "Colon", "Colon", null));
        assertThat(PlaceSearch.suggest("colon", places)).extracting("name").containsExactly("Colon", "Metro Colon", "Colonnade Mall");
    }
}
