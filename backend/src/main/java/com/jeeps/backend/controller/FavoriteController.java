package com.jeeps.backend.controller;

import com.jeeps.backend.dto.AddFavoriteRequest;
import com.jeeps.backend.dto.FavoriteResponse;
import com.jeeps.backend.service.FavoriteService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    @GetMapping
    public List<FavoriteResponse> getFavorites(@AuthenticationPrincipal Long userId) {
        return favoriteService.getUserFavorites(userId);
    }

    @PostMapping
    public FavoriteResponse addFavorite(@Valid @RequestBody AddFavoriteRequest request, @AuthenticationPrincipal Long userId) {
        return favoriteService.addFavorite(userId, request.routeCode());
    }

    @DeleteMapping("/{routeCode}")
    public Map<String, String> removeFavorite(@PathVariable String routeCode, @AuthenticationPrincipal Long userId) {
        favoriteService.removeFavorite(userId, routeCode);
        return Map.of("message", "Removed from favorites successfully");
    }

    @GetMapping("/check/{routeCode}")
    public Map<String, Boolean> checkFavorite(@PathVariable String routeCode, @AuthenticationPrincipal Long userId) {
        return Map.of("isFavorited", favoriteService.isFavorited(userId, routeCode));
    }
}
