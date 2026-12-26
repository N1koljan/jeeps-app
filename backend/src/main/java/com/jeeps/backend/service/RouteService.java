package com.jeeps.backend.service;

import com.jeeps.backend.dto.FareRateInfo;
import com.jeeps.backend.dto.RouteDetail;
import com.jeeps.backend.dto.RouteSuggestion;
import com.jeeps.backend.dto.RouteSummary;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.model.FareRate;
import com.jeeps.backend.model.Route;
import com.jeeps.backend.model.RouteDirection;
import com.jeeps.backend.model.RouteStop;
import com.jeeps.backend.repository.ReviewRepository;
import com.jeeps.backend.repository.ReviewRepository.RatingSummary;
import com.jeeps.backend.repository.RouteDirectionRepository;
import com.jeeps.backend.repository.RouteRepository;
import com.jeeps.backend.repository.RouteStopRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Comparator;
import java.util.IntSummaryStatistics;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class RouteService {

    public static final String ATTRIBUTION = "© OpenStreetMap contributors, https://www.openstreetmap.org/copyright";
    private static final List<String> DIRECTION_ORDER = List.of("outbound", "inbound", "loop");

    private final RouteRepository routeRepository;
    private final RouteDirectionRepository directionRepository;
    private final RouteStopRepository routeStopRepository;
    private final ReviewRepository reviewRepository;
    private final FareService fareService;

    public RouteService(RouteRepository routeRepository, RouteDirectionRepository directionRepository, RouteStopRepository routeStopRepository,
                        ReviewRepository reviewRepository, FareService fareService) {
        this.routeRepository = routeRepository;
        this.directionRepository = directionRepository;
        this.routeStopRepository = routeStopRepository;
        this.reviewRepository = reviewRepository;
        this.fareService = fareService;
    }

    public List<RouteSummary> getAllRoutes() {
        return summarize(routeRepository.findAllByOrderByRouteCode());
    }

    public List<RouteSummary> getPopularRoutes() {
        return summarize(routeRepository.findByFeaturedOrderNotNullOrderByFeaturedOrder());
    }

    public List<RouteSummary> searchRoutes(String query) {
        String text = query.trim();
        return summarize(routeRepository
                .findByRouteCodeContainingIgnoreCaseOrRouteNameContainingIgnoreCaseOrAreaContainingIgnoreCaseOrderByRouteCode(text, text, text));
    }

    public List<RouteSuggestion> getSuggestions(String query) {
        String text = query.trim();
        return routeRepository.findTop5ByRouteCodeContainingIgnoreCaseOrRouteNameContainingIgnoreCaseOrderByRouteCode(text, text).stream()
                .map(r -> new RouteSuggestion(r.getRouteCode(), r.getRouteName(), "route"))
                .toList();
    }

    public RouteDetail getRoute(String code) {
        Route route = findRoute(code);
        List<RouteDirection> directions = directionRepository.findByRouteIdIn(List.of(route.getId()));
        Map<Long, List<RouteStop>> stops = routeStopRepository.findByRouteId(route.getId()).stream()
                .collect(Collectors.groupingBy(s -> s.getDirection().getId()));
        FareRate rate = fareService.ratesToday().get(route.getVehicleType());
        RouteSummary summary = summarize(List.of(route)).getFirst();
        List<RouteDetail.Variant> variants = byVariant(directions).entrySet().stream()
                .map(v -> new RouteDetail.Variant(v.getKey(), ReviewStatus.ofVariant(v.getValue()), v.getValue().stream()
                        .sorted(Comparator.comparing(d -> DIRECTION_ORDER.indexOf(d.getDirection())))
                        .map(d -> toDirection(d, stops.getOrDefault(d.getId(), List.of()), rate))
                        .toList()))
                .toList();
        return new RouteDetail(summary, rate == null ? null : FareRateInfo.of(rate), variants, ATTRIBUTION);
    }

    public Route findRoute(String code) {
        return routeRepository.findByRouteCodeIgnoreCase(code.trim())
                .orElseThrow(() -> ApiException.notFound("Route not found"));
    }

    /** Summaries by route code, for lists that show routes, such as favorites. */
    public Map<String, RouteSummary> summariesByCode(Collection<String> routeCodes) {
        return summarize(routeRepository.findByRouteCodeInOrderByRouteCode(routeCodes)).stream()
                .collect(Collectors.toMap(RouteSummary::routeCode, Function.identity()));
    }

    /** Loads directions, ratings and fares once for all routes, not once per route. */
    private List<RouteSummary> summarize(List<Route> routes) {
        if (routes.isEmpty()) return List.of();
        Map<Long, List<RouteDirection>> directions = directionRepository.findByRouteIdIn(routes.stream().map(Route::getId).toList()).stream()
                .collect(Collectors.groupingBy(d -> d.getRoute().getId()));
        Map<String, RatingSummary> ratings = reviewRepository.summarizeRatings(routes.stream().map(Route::getRouteCode).toList()).stream()
                .collect(Collectors.toMap(RatingSummary::getRouteCode, Function.identity()));
        Map<String, FareRate> rates = fareService.ratesToday();
        return routes.stream()
                .map(r -> toSummary(r, directions.getOrDefault(r.getId(), List.of()), ratings.get(r.getRouteCode()), rates.get(r.getVehicleType())))
                .toList();
    }

    private static RouteSummary toSummary(Route route, List<RouteDirection> directions, RatingSummary rating, FareRate rate) {
        Map<String, List<RouteDirection>> variants = byVariant(directions);
        IntSummaryStatistics distances = directions.stream().map(RouteDirection::getDistanceM).filter(Objects::nonNull)
                .mapToInt(Integer::intValue).summaryStatistics();
        boolean known = distances.getCount() > 0;
        return new RouteSummary(route.getId(), route.getRouteCode(), route.getRouteName(), route.getArea(), route.getVehicleType(),
                route.getSchedule(), route.getTravelTime(), false,
                variants.size(), known ? distances.getMin() : null, known ? distances.getMax() : null, FareCalculator.minimum(rate),
                directions.isEmpty() ? null : directions.getFirst().getSource(),
                ReviewStatus.weakest(variants.values().stream().map(ReviewStatus::ofVariant).toList()),
                rating == null ? null : rating.getAverage(), rating == null ? 0 : rating.getTotal());
    }

    static Map<String, List<RouteDirection>> byVariant(Collection<RouteDirection> directions) {
        return directions.stream().collect(Collectors.groupingBy(RouteDirection::getVariantName, TreeMap::new, Collectors.toList()));
    }

    private static RouteDetail.Direction toDirection(RouteDirection d, List<RouteStop> stops, FareRate rate) {
        return new RouteDetail.Direction(d.getDirection(), d.getFromName(), d.getToName(), d.getDistanceM(), FareCalculator.estimate(rate, d.getDistanceM()),
                d.getSource(), d.getSourceReference(), d.getReviewStatus(), d.getLastVerifiedAt(),
                stops.stream().map(s -> new RouteDetail.StopItem(s.getStopOrder(), s.getStop().getName(), s.getStop().getLatitude(),
                        s.getStop().getLongitude(), s.getDistanceFromStartM(), s.getStreetName(), s.getMatchMethod())).toList());
    }
}
