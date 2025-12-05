package com.jeeps.backend.controller;

import com.jeeps.backend.dto.RouteResponse;
import com.jeeps.backend.dto.RouteSuggestion;
import com.jeeps.backend.service.RouteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = "http://localhost:5173")
public class RouteController {

    private final RouteService routeService;

    public RouteController(RouteService routeService) {
        this.routeService = routeService;
    }

    /**
     * GET /api/routes - Get all routes
     */
    @GetMapping
    public ResponseEntity<?> getAllRoutes() {
        try {
            List<RouteResponse> routes = routeService.getAllRoutes();
            return ResponseEntity.ok(routes);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    /**
     * GET /api/routes/search?query=keyword - Search routes
     */
    @GetMapping("/search")
    public ResponseEntity<?> searchRoutes(@RequestParam String query) {
        try {
            List<RouteResponse> routes = routeService.searchRoutes(query);
            return ResponseEntity.ok(routes);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    /**
     * GET /api/routes/suggestions?query=keyword - Get autocomplete suggestions
     */
    @GetMapping("/suggestions")
    public ResponseEntity<?> getSuggestions(@RequestParam String query) {
        try {
            List<RouteSuggestion> suggestions = routeService.getSuggestions(query);
            return ResponseEntity.ok(suggestions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    /**
     * GET /api/routes/{code} - Get route by code
     */
    @GetMapping("/{code}")
    public ResponseEntity<?> getRouteByCode(@PathVariable String code) {
        try {
            RouteResponse route = routeService.getRouteByCode(code);
            return ResponseEntity.ok(route);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Helper method to create error response
     */
    private Map<String, String> createErrorResponse(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("error", message);
        return error;
    }
}