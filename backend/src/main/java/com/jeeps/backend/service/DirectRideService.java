package com.jeeps.backend.service;

import com.jeeps.backend.dto.DirectRidesResponse;
import com.jeeps.backend.dto.DirectRidesResponse.DirectRide;
import com.jeeps.backend.dto.DirectRidesResponse.MatchedPlace;
import com.jeeps.backend.dto.PlaceSuggestion;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.model.FareRate;
import com.jeeps.backend.model.Route;
import com.jeeps.backend.model.RouteDirection;
import com.jeeps.backend.model.RouteStop;
import com.jeeps.backend.repository.RouteDirectionRepository;
import com.jeeps.backend.repository.RouteStopRepository;
import com.jeeps.backend.repository.RouteStopRepository.LastStop;
import com.jeeps.backend.service.PlaceSearch.Found;
import com.jeeps.backend.service.PlaceSearch.Kind;
import com.jeeps.backend.service.PlaceSearch.Place;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Finds rides without a transfer. Boarding always comes before getting off, and a ride never goes past the end of a direction. */
@Service
@Transactional(readOnly = true)
public class DirectRideService {

    private final PlaceSearch placeSearch;
    private final RouteStopRepository routeStopRepository;
    private final RouteDirectionRepository directionRepository;
    private final FareService fareService;

    public DirectRideService(PlaceSearch placeSearch, RouteStopRepository routeStopRepository, RouteDirectionRepository directionRepository,
                             FareService fareService) {
        this.placeSearch = placeSearch;
        this.routeStopRepository = routeStopRepository;
        this.directionRepository = directionRepository;
        this.fareService = fareService;
    }

    /**
     * A matched place on one direction. A terminal is at position 0 or after the last stop; a stop is at its order.
     *
     * @param stop      null for a terminal
     * @param distanceM distance from the start; null when unknown
     */
    record Point(Place place, boolean exact, int position, Integer distanceM, RouteStop stop) {
    }

    private record Pair(RouteDirection direction, Point board, Point dropOff) {

        int partialCount() {
            return (board.exact() ? 0 : 1) + (dropOff.exact() ? 0 : 1);
        }

        int stopCount() {
            return dropOff.position() - board.position();
        }

        Integer distanceM() {
            return board.distanceM() == null || dropOff.distanceM() == null ? null : dropOff.distanceM() - board.distanceM();
        }
    }

    public DirectRidesResponse find(String from, String to) {
        if (from.isBlank() || to.isBlank()) throw ApiException.badRequest("Enter both places");
        if (PlaceName.of(from).compact().equals(PlaceName.of(to).compact())) throw ApiException.badRequest("Choose two different places");

        List<Place> places = placeSearch.allPlaces();
        // A terminal counts only where the ride can use it: board where a direction starts, get off where it ends.
        List<Found> fromFound = resolve(from, places, Kind.END);
        List<Found> toFound = resolve(to, places, Kind.START);
        if (fromFound.isEmpty() || toFound.isEmpty()) {
            List<PlaceSuggestion> fromSuggestions = fromFound.isEmpty() ? suggest(from, places, Kind.END) : List.of();
            List<PlaceSuggestion> toSuggestions = toFound.isEmpty() ? suggest(to, places, Kind.START) : List.of();
            String unclear = Stream.of(fromFound.isEmpty() ? from.trim() : null, toFound.isEmpty() ? to.trim() : null)
                    .filter(Objects::nonNull).map(s -> "\"" + s + "\"").collect(Collectors.joining(" and "));
            return new DirectRidesResponse("choose_place", "We could not tell which place you mean by " + unclear + ".",
                    List.of(), fromSuggestions, toSuggestions, RouteService.ATTRIBUTION);
        }

        List<DirectRide> rides = findRides(fromFound, toFound);
        return rides.isEmpty()
                ? new DirectRidesResponse("no_direct_ride", "No direct ride found.", rides, List.of(), List.of(), RouteService.ATTRIBUTION)
                : new DirectRidesResponse("rides_found", rides.size() + (rides.size() == 1 ? " direct ride found." : " direct rides found."),
                rides, List.of(), List.of(), RouteService.ATTRIBUTION);
    }

    /**
     * Prefers places that can be used on this side of the ride. A terminal that is known only on the other side is still
     * a known place: findRides then finds no ride with it, instead of the user hearing that the place is unknown.
     */
    private static List<Found> resolve(String typed, List<Place> places, Kind otherSide) {
        List<Found> usable = PlaceSearch.resolve(typed, without(places, otherSide));
        return usable.isEmpty() ? PlaceSearch.resolve(typed, places) : usable;
    }

    private static List<PlaceSuggestion> suggest(String typed, List<Place> places, Kind otherSide) {
        List<PlaceSuggestion> usable = PlaceSearch.suggest(typed, without(places, otherSide));
        return usable.isEmpty() ? PlaceSearch.suggest(typed, places) : usable;
    }

    private static List<Place> without(List<Place> places, Kind kind) {
        return places.stream().filter(p -> p.kind() != kind).toList();
    }

    private List<DirectRide> findRides(List<Found> from, List<Found> to) {
        List<Found> all = Stream.concat(from.stream(), to.stream()).toList();
        Set<Long> stopIds = all.stream().map(f -> f.place().stopId()).filter(Objects::nonNull).collect(Collectors.toSet());
        List<RouteStop> stops = routeStopRepository.findByStopsOrStreets(stopIds, namesOf(all, Kind.STREET));
        List<RouteDirection> terminals = directionRepository.findByTerminals(namesOf(all, Kind.START), namesOf(all, Kind.END));

        Map<Long, RouteDirection> directions = new LinkedHashMap<>();
        stops.forEach(s -> directions.putIfAbsent(s.getDirection().getId(), s.getDirection()));
        terminals.forEach(d -> directions.putIfAbsent(d.getId(), d));
        Map<Long, List<RouteStop>> stopsOf = stops.stream().collect(Collectors.groupingBy(s -> s.getDirection().getId()));

        Map<Long, Integer> lastOrders = routeStopRepository.findLastStops(terminals.stream().map(RouteDirection::getId).toList()).stream()
                .collect(Collectors.toMap(LastStop::getDirectionId, LastStop::getLastOrder));

        List<Pair> best = new ArrayList<>();
        for (RouteDirection d : directions.values()) {
            List<RouteStop> here = stopsOf.getOrDefault(d.getId(), List.of());
            int end = lastOrders.getOrDefault(d.getId(), 0) + 1;
            Pair pair = bestPair(d, pointsOn(d, here, from, end), pointsOn(d, here, to, end));
            if (pair != null) best.add(pair);
        }
        if (best.isEmpty()) return List.of();

        Set<Long> routeIds = best.stream().map(p -> p.direction().getRoute().getId()).collect(Collectors.toSet());
        Map<Long, Map<String, List<RouteDirection>>> variants = new HashMap<>();
        directionRepository.findByRouteIdIn(routeIds).stream().collect(Collectors.groupingBy(d -> d.getRoute().getId()))
                .forEach((id, directionsOfRoute) -> variants.put(id, RouteService.byVariant(directionsOfRoute)));
        Map<String, FareRate> rates = fareService.ratesToday();
        return best.stream()
                .sorted(Comparator.comparingInt(Pair::partialCount)
                        .thenComparing(Pair::distanceM, Comparator.nullsLast(Comparator.naturalOrder()))
                        .thenComparing(p -> p.direction().getRoute().getRouteCode())
                        .thenComparing(p -> p.direction().getVariantName())
                        .thenComparing(p -> p.direction().getDirection()))
                .map(p -> toRide(p, variants.get(p.direction().getRoute().getId()).get(p.direction().getVariantName()), rates))
                .toList();
    }

    private static Collection<String> namesOf(List<Found> found, Kind kind) {
        return found.stream().filter(f -> f.place().kind() == kind).map(f -> f.place().name()).collect(Collectors.toCollection(HashSet::new));
    }

    /**
     * Every match on this direction, with the best reason when one stop matches in several ways.
     *
     * @param end the position after the last stop
     */
    private static List<Point> pointsOn(RouteDirection d, List<RouteStop> stops, List<Found> found, int end) {
        List<Point> points = new ArrayList<>();
        for (RouteStop s : stops) {
            found.stream()
                    .filter(f -> switch (f.place().kind()) {
                        case STOP, ALIAS -> f.place().stopId().equals(s.getStop().getId());
                        case STREET -> f.place().name().equals(s.getStreetName());
                        case START, END -> false;
                    })
                    .min(Comparator.comparing((Found f) -> !f.exact()).thenComparing(f -> f.place().kind()))
                    .ifPresent(f -> points.add(new Point(f.place(), f.exact(), s.getStopOrder(), s.getDistanceFromStartM(), s)));
        }
        for (Found f : found) {
            if (f.place().kind() == Kind.START && f.place().name().equals(d.getFromName()))
                points.add(new Point(f.place(), f.exact(), 0, d.getDistanceM() == null ? null : 0, null));
            if (f.place().kind() == Kind.END && f.place().name().equals(d.getToName()))
                points.add(new Point(f.place(), f.exact(), end, d.getDistanceM(), null));
        }
        return points;
    }

    /** Exact matches first, then the shortest ride: by metres when both distances are known, else by number of stops. */
    private static Pair bestPair(RouteDirection d, List<Point> boards, List<Point> dropOffs) {
        Pair best = null;
        Comparator<Pair> order = Comparator.comparingInt(Pair::partialCount).thenComparing(DirectRideService::compareLength);
        for (Point board : boards) {
            for (Point dropOff : dropOffs) {
                boolean sameStop = board.stop() != null && dropOff.stop() != null
                        && board.stop().getStop().getId().equals(dropOff.stop().getStop().getId());
                if (board.position() >= dropOff.position() || sameStop) continue;
                Pair pair = new Pair(d, board, dropOff);
                if (best == null || order.compare(pair, best) < 0) best = pair;
            }
        }
        return best;
    }

    private static int compareLength(Pair a, Pair b) {
        Integer metresA = a.distanceM();
        Integer metresB = b.distanceM();
        int byMetres = metresA == null || metresB == null ? 0 : metresA.compareTo(metresB);
        return byMetres != 0 ? byMetres : Integer.compare(a.stopCount(), b.stopCount());
    }

    private static DirectRide toRide(Pair pair, List<RouteDirection> variant, Map<String, FareRate> rates) {
        RouteDirection d = pair.direction();
        Route route = d.getRoute();
        FareRate rate = rates.get(route.getVehicleType());
        return new DirectRide(route.getRouteCode(), route.getRouteName(), route.getVehicleType(), d.getVariantName(), d.getDirection(),
                d.getFromName(), d.getToName(), toPlace(pair.board()), toPlace(pair.dropOff()), pair.partialCount() == 0,
                pair.distanceM(), FareCalculator.estimate(rate, pair.distanceM()), FareCalculator.minimum(rate),
                d.getSource(), ReviewStatus.ofVariant(variant));
    }

    private static MatchedPlace toPlace(Point point) {
        Place place = point.place();
        RouteStop stop = point.stop();
        String matchedBy = place.kind() == Kind.START || place.kind() == Kind.END ? "terminal" : place.kind().name().toLowerCase(Locale.ROOT);
        return stop == null
                ? new MatchedPlace(place.name(), matchedBy, place.text(), point.exact(), null, null, null, null, null)
                : new MatchedPlace(stop.getStop().getName(), matchedBy, place.text(), point.exact(), stop.getStopOrder(), stop.getStreetName(),
                stop.getStop().getLatitude(), stop.getStop().getLongitude(), stop.getMatchMethod());
    }
}
