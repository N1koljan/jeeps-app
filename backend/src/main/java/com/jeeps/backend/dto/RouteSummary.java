package com.jeeps.backend.dto;

/**
 * A route without its stops.
 *
 * @param scheduleVerified always false for now: schedule and travel time come from the old list, without a source
 * @param minDistanceM     shortest direction with a known distance; null when none is known
 * @param maxDistanceM     longest direction with a known distance; null when none is known
 * @param minimumFare      the fare for the shortest ride, to show as "from"; not the fare of the full trip
 * @param rating           average of real reviews, null when there are none
 */
public record RouteSummary(Long id, String routeCode, String routeName, String area, String vehicleType,
                           String schedule, String travelTime, boolean scheduleVerified,
                           int variantCount, Integer minDistanceM, Integer maxDistanceM, FareEstimate minimumFare,
                           String source, String reviewStatus, Double rating, long reviewCount) {
}
