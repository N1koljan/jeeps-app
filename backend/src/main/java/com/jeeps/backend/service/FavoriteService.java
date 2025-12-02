package com.jeeps.backend.service;

import com.jeeps.backend.dto.FavoriteResponse;
import com.jeeps.backend.model.Favorite;
import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.FavoriteRepository;
import com.jeeps.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;

    public FavoriteService(FavoriteRepository favoriteRepository, UserRepository userRepository) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
    }

    /**
     * Get all favorites for a user
     */
    public List<FavoriteResponse> getUserFavorites(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Favorite> favorites = favoriteRepository.findByUserOrderByCreatedAtDesc(user);

        return favorites.stream()
                .map(this::mapToFavoriteResponse)
                .collect(Collectors.toList());
    }

    /**
     * Add a route to favorites
     */
    @Transactional
    public FavoriteResponse addFavorite(String email, String routeCode, String routeName,
                                        String area, String baseFare, String distance) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if already favorited
        if (favoriteRepository.existsByUserAndRouteCode(user, routeCode)) {
            throw new RuntimeException("Route already in favorites");
        }

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setRouteCode(routeCode);
        favorite.setRouteName(routeName);
        favorite.setArea(area);
        favorite.setBaseFare(baseFare);
        favorite.setDistance(distance);

        Favorite savedFavorite = favoriteRepository.save(favorite);
        return mapToFavoriteResponse(savedFavorite);
    }

    /**
     * Remove a route from favorites
     */
    @Transactional
    public void removeFavorite(String email, String routeCode) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!favoriteRepository.existsByUserAndRouteCode(user, routeCode)) {
            throw new RuntimeException("Route not in favorites");
        }

        favoriteRepository.deleteByUserAndRouteCode(user, routeCode);
    }

    /**
     * Check if a route is favorited by user
     */
    public boolean isFavorited(String email, String routeCode) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return favoriteRepository.existsByUserAndRouteCode(user, routeCode);
    }

    /**
     * Helper method to map Favorite entity to FavoriteResponse DTO
     */
    private FavoriteResponse mapToFavoriteResponse(Favorite favorite) {
        return new FavoriteResponse(
                favorite.getId(),
                favorite.getRouteCode(),
                favorite.getRouteName(),
                favorite.getArea(),
                favorite.getBaseFare(),
                favorite.getDistance(),
                favorite.getCreatedAt()
        );
    }
}