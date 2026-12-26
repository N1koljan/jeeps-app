package com.jeeps.backend.service;

import com.jeeps.backend.dto.PlaceSuggestion;
import com.jeeps.backend.model.Stop;
import com.jeeps.backend.repository.RouteDirectionRepository;
import com.jeeps.backend.repository.RouteStopRepository;
import com.jeeps.backend.repository.StopRepository;
import com.jeeps.backend.service.PlaceName.Match;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

/**
 * Finds places by what the user typed: stop names, their aliases, streets and route terminals.
 * It reads all place names (about 1,000 short rows) because spelling differences cannot be compared well in SQL.
 */
@Service
public class PlaceSearch {

    /** Without an exact match, more different places than this means the text is too vague to choose for the user. */
    static final int MAX_PARTIAL_PLACES = 8;
    private static final int MAX_SUGGESTIONS = 10;

    /** START is a terminal where a direction begins, END one where it ends. The order is the preference between equal matches. */
    public enum Kind { STOP, ALIAS, STREET, START, END }

    /**
     * @param name   the stop, street or terminal name
     * @param text   the name or alias to compare with
     * @param stopId only for stops and aliases
     */
    public record Place(Kind kind, String name, String text, PlaceName key, Long stopId) {

        Place(Kind kind, String name, String text, Long stopId) {
            this(kind, name, text, PlaceName.of(text), stopId);
        }

        String type() {
            return switch (kind) {
                case STOP, ALIAS -> "stop";
                case STREET -> "street";
                case START, END -> "terminal";
            };
        }
    }

    public record Found(Place place, boolean exact) {
    }

    private final StopRepository stopRepository;
    private final RouteStopRepository routeStopRepository;
    private final RouteDirectionRepository directionRepository;

    public PlaceSearch(StopRepository stopRepository, RouteStopRepository routeStopRepository, RouteDirectionRepository directionRepository) {
        this.stopRepository = stopRepository;
        this.routeStopRepository = routeStopRepository;
        this.directionRepository = directionRepository;
    }

    public List<Place> allPlaces() {
        List<Place> places = new ArrayList<>();
        for (Stop stop : stopRepository.findAll()) {
            places.add(new Place(Kind.STOP, stop.getName(), stop.getName(), stop.getId()));
            for (String alias : stop.getAliases()) places.add(new Place(Kind.ALIAS, stop.getName(), alias, stop.getId()));
        }
        for (String street : routeStopRepository.findStreetNames()) places.add(new Place(Kind.STREET, street, street, null));
        for (String name : directionRepository.findFromNames()) places.add(new Place(Kind.START, name, name, null));
        for (String name : directionRepository.findToNames()) places.add(new Place(Kind.END, name, name, null));
        return places;
    }

    /**
     * The places a typed name can mean. Empty when it is unknown or too vague, so that nothing is guessed:
     * fewer than 3 letters or digits, only general words such as "Cebu City" or "mall" (these must match a whole
     * name), or more than 8 different places and none with exactly this name.
     */
    public static List<Found> resolve(String typed, List<Place> places) {
        PlaceName key = PlaceName.of(typed);
        if (key.isTooShort()) return List.of();
        List<Found> found = new ArrayList<>();
        for (Place place : places) {
            Match match = key.match(place.key());
            if (match == Match.EXACT || (match == Match.PARTIAL && !key.isGeneric())) found.add(new Found(place, match == Match.EXACT));
        }
        boolean anyExact = found.stream().anyMatch(Found::exact);
        long different = found.stream().map(f -> PlaceName.of(f.place().name()).compact()).distinct().count();
        return anyExact || different <= MAX_PARTIAL_PLACES ? found : List.of();
    }

    public List<PlaceSuggestion> suggest(String typed) {
        return suggest(typed, allPlaces());
    }

    /** Best matches first, each name once. Names too short to search for, such as the terminal "SM", are left out. */
    public static List<PlaceSuggestion> suggest(String typed, Collection<Place> places) {
        PlaceName key = PlaceName.of(typed);
        record Candidate(Place place, Match match) {
        }
        Stream<Candidate> candidates = places.stream().filter(p -> !PlaceName.of(p.name()).isTooShort())
                .map(p -> new Candidate(p, key.match(p.key())))
                .filter(c -> c.match() != Match.NONE)
                .sorted(Comparator.comparing(Candidate::match)
                        .thenComparing(c -> c.place().kind())
                        .thenComparing(c -> c.place().text().length())
                        .thenComparing(c -> c.place().text()));
        Set<String> seen = new HashSet<>();
        return candidates.filter(c -> seen.add(PlaceName.of(c.place().name()).compact()))
                .limit(MAX_SUGGESTIONS)
                .map(c -> new PlaceSuggestion(c.place().name(), c.place().type(), c.place().text()))
                .toList();
    }
}
