package com.jeeps.backend.dto;

import java.time.LocalDateTime;

/** A favorite with the current data of its route. See RouteSummary for the distances and the fare. */
public record FavoriteResponse(Long id, String routeCode, String routeName, String area, Integer minDistanceM, Integer maxDistanceM,
                               FareEstimate minimumFare, String reviewStatus, LocalDateTime createdAt) {
}
