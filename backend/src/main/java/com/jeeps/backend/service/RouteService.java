package com.jeeps.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jeeps.backend.dto.RouteResponse;
import com.jeeps.backend.dto.RouteSuggestion;
import com.jeeps.backend.model.Route;
import com.jeeps.backend.repository.RouteRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RouteService {

    private final RouteRepository routeRepository;
    private final ObjectMapper objectMapper;

    public RouteService(RouteRepository routeRepository, ObjectMapper objectMapper) {
        this.routeRepository = routeRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * Get all routes
     */
    public List<RouteResponse> getAllRoutes() {
        List<Route> routes = routeRepository.findAll();
        return routes.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Search routes by query (code, name, or area)
     */
    public List<RouteResponse> searchRoutes(String query) {
        String searchTerm = query.toLowerCase().trim();

        List<Route> routes = routeRepository.findAll().stream()
                .filter(route ->
                        route.getRouteCode().toLowerCase().contains(searchTerm) ||
                                route.getRouteName().toLowerCase().contains(searchTerm) ||
                                (route.getArea() != null && route.getArea().toLowerCase().contains(searchTerm))
                )
                .collect(Collectors.toList());

        return routes.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get autocomplete suggestions
     */
    public List<RouteSuggestion> getSuggestions(String query) {
        String searchTerm = query.toLowerCase().trim();

        List<Route> routes = routeRepository.findAll().stream()
                .filter(route ->
                        route.getRouteCode().toLowerCase().contains(searchTerm) ||
                                route.getRouteName().toLowerCase().contains(searchTerm)
                )
                .limit(5)  // Limit to 5 suggestions
                .collect(Collectors.toList());

        return routes.stream()
                .map(route -> new RouteSuggestion(
                        route.getRouteCode(),
                        route.getRouteName(),
                        "route"
                ))
                .collect(Collectors.toList());
    }

    /**
     * Get route by code
     */
    public RouteResponse getRouteByCode(String code) {
        Route route = routeRepository.findByRouteCode(code)
                .orElseThrow(() -> new RuntimeException("Route not found: " + code));
        return convertToResponse(route);
    }

    /**
     * Convert Route entity to RouteResponse DTO
     */
    private RouteResponse convertToResponse(Route route) {
        RouteResponse response = new RouteResponse();
        response.setId(route.getId());
        response.setRouteCode(route.getRouteCode());
        response.setRouteName(route.getRouteName());
        response.setArea(route.getArea());
        response.setBaseFare(route.getBaseFare());
        response.setDistance(route.getDistance());
        response.setTravelTime(route.getTravelTime());
        response.setSchedule(route.getSchedule());
        response.setTotalStops(route.getTotalStops());
        response.setRating(route.getRating());

        // Parse stops from JSON string to List
        if (route.getStops() != null && !route.getStops().isEmpty()) {
            try {
                List<String> stopsList = objectMapper.readValue(
                        route.getStops(),
                        new TypeReference<List<String>>() {}
                );
                response.setStops(stopsList);
            } catch (Exception e) {
                // If JSON parsing fails, split by comma as fallback
                response.setStops(List.of(route.getStops().split(",")));
            }
        } else {
            response.setStops(new ArrayList<>());
        }

        return response;
    }
}