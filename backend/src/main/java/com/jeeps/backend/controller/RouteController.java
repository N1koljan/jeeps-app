package com.jeeps.backend.controller;

import com.jeeps.backend.dto.DirectRidesResponse;
import com.jeeps.backend.dto.RouteDetail;
import com.jeeps.backend.dto.RouteSuggestion;
import com.jeeps.backend.dto.RouteSummary;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.service.DirectRideService;
import com.jeeps.backend.service.RouteService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = "http://localhost:5173")
public class RouteController {

    static final int MAX_QUERY_LENGTH = 100;

    private final RouteService routeService;
    private final DirectRideService directRideService;

    public RouteController(RouteService routeService, DirectRideService directRideService) {
        this.routeService = routeService;
        this.directRideService = directRideService;
    }

    @GetMapping
    public List<RouteSummary> getAllRoutes() {
        return routeService.getAllRoutes();
    }

    @GetMapping("/popular")
    public List<RouteSummary> getPopularRoutes() {
        return routeService.getPopularRoutes();
    }

    @GetMapping("/search")
    public List<RouteSummary> searchRoutes(@RequestParam String query) {
        return routeService.searchRoutes(checkLength(query));
    }

    @GetMapping("/suggestions")
    public List<RouteSuggestion> getSuggestions(@RequestParam String query) {
        return routeService.getSuggestions(checkLength(query));
    }

    @GetMapping("/direct")
    public DirectRidesResponse findDirectRides(@RequestParam String from, @RequestParam String to) {
        return directRideService.find(checkLength(from), checkLength(to));
    }

    @GetMapping("/{code}")
    public RouteDetail getRoute(@PathVariable String code) {
        return routeService.getRoute(code);
    }

    static String checkLength(String text) {
        if (text.length() > MAX_QUERY_LENGTH) throw ApiException.badRequest("Use at most " + MAX_QUERY_LENGTH + " characters");
        return text;
    }
}
