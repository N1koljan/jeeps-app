package com.jeeps.backend.service;

import com.jeeps.backend.dto.FavoriteResponse;
import com.jeeps.backend.dto.RouteSummary;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.model.Favorite;
import com.jeeps.backend.model.Route;
import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.FavoriteRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class FavoriteService {

    private static final String ALREADY_ADDED = "Route already in favorites";

    private final FavoriteRepository favoriteRepository;
    private final UserService userService;
    private final RouteService routeService;

    public FavoriteService(FavoriteRepository favoriteRepository, UserService userService, RouteService routeService) {
        this.favoriteRepository = favoriteRepository;
        this.userService = userService;
        this.routeService = routeService;
    }

    /** Newest first. Name, fare and distance are the current ones, not those from when the favorite was added. */
    public List<FavoriteResponse> getUserFavorites(Long userId) {
        List<Favorite> favorites = favoriteRepository.findByUserOrderByCreatedAtDescIdDesc(userService.findUser(userId));
        Map<String, RouteSummary> routes = routeService.summariesByCode(favorites.stream().map(Favorite::getRouteCode).toList());
        return favorites.stream().map(f -> toResponse(f, routes.get(f.getRouteCode()))).toList();
    }

    @Transactional
    public FavoriteResponse addFavorite(Long userId, String routeCode) {
        User user = userService.findUser(userId);
        Route route = routeService.findRoute(routeCode);
        if (favoriteRepository.existsByUserAndRouteCode(user, route.getRouteCode())) throw ApiException.badRequest(ALREADY_ADDED);

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setRouteCode(route.getRouteCode());
        favorite.setRouteName(route.getRouteName());
        try {
            favoriteRepository.saveAndFlush(favorite);
        } catch (DataIntegrityViolationException e) {
            throw ApiException.badRequest(ALREADY_ADDED); // added twice at the same moment
        }
        return toResponse(favorite, routeService.summariesByCode(List.of(route.getRouteCode())).get(route.getRouteCode()));
    }

    @Transactional
    public void removeFavorite(Long userId, String routeCode) {
        if (favoriteRepository.deleteByUserAndRouteCode(userService.findUser(userId), routeCode) == 0) {
            throw ApiException.badRequest("Route not in favorites");
        }
    }

    public boolean isFavorited(Long userId, String routeCode) {
        return favoriteRepository.existsByUserAndRouteCode(userService.findUser(userId), routeCode);
    }

    private static FavoriteResponse toResponse(Favorite favorite, RouteSummary route) {
        return new FavoriteResponse(favorite.getId(), route.routeCode(), route.routeName(), route.area(), route.minDistanceM(),
                route.maxDistanceM(), route.minimumFare(), route.reviewStatus(), favorite.getCreatedAt());
    }
}
