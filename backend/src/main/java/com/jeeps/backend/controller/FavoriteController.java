package com.jeeps.backend.controller;

import com.jeeps.backend.dto.FavoriteResponse;
import com.jeeps.backend.service.FavoriteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@CrossOrigin(origins = "http://localhost:5173")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    /**
     * GET /api/favorites - Get all user's favorites
     */
    @GetMapping
    public ResponseEntity<?> getFavorites(Authentication authentication) {
        try {
            String email = authentication.getName();
            List<FavoriteResponse> favorites = favoriteService.getUserFavorites(email);
            return ResponseEntity.ok(favorites);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    /**
     * POST /api/favorites - Add a route to favorites
     */
    @PostMapping
    public ResponseEntity<?> addFavorite(
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        try {
            String email = authentication.getName();
            String routeCode = request.get("routeCode");
            String routeName = request.get("routeName");
            String area = request.get("area");
            String baseFare = request.get("baseFare");
            String distance = request.get("distance");

            FavoriteResponse favorite = favoriteService.addFavorite(
                    email, routeCode, routeName, area, baseFare, distance);
            return ResponseEntity.ok(favorite);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    /**
     * DELETE /api/favorites/{routeCode} - Remove a route from favorites
     */
    @DeleteMapping("/{routeCode}")
    public ResponseEntity<?> removeFavorite(
            @PathVariable String routeCode,
            Authentication authentication) {
        try {
            String email = authentication.getName();
            favoriteService.removeFavorite(email, routeCode);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Removed from favorites successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    /**
     * GET /api/favorites/check/{routeCode} - Check if a route is favorited
     */
    @GetMapping("/check/{routeCode}")
    public ResponseEntity<?> checkFavorite(
            @PathVariable String routeCode,
            Authentication authentication) {
        try {
            String email = authentication.getName();
            boolean isFavorited = favoriteService.isFavorited(email, routeCode);

            Map<String, Boolean> response = new HashMap<>();
            response.put("isFavorited", isFavorited);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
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