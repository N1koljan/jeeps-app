package com.jeeps.backend.dto;

import java.util.List;

/**
 * @param outcome         rides_found, no_direct_ride, or choose_place when a place is unknown or too vague
 * @param message         a sentence that can be shown to the user
 * @param fromSuggestions places to choose from when "from" was the problem, else empty
 * @param toSuggestions   places to choose from when "to" was the problem, else empty
 */
public record DirectRidesResponse(String outcome, String message, List<DirectRide> rides,
                                  List<PlaceSuggestion> fromSuggestions, List<PlaceSuggestion> toSuggestions, String attribution) {

    /**
     * One direction of one route variant that goes from the first place to the second.
     *
     * @param exact         both places matched exactly
     * @param distanceM     distance ridden; null when unknown
     * @param estimatedFare null when the distance is unknown; show minimumFare as "from" instead
     * @param reviewStatus  of the variant
     */
    public record DirectRide(String routeCode, String routeName, String vehicleType, String variant, String direction,
                             String directionFrom, String directionTo, MatchedPlace board, MatchedPlace dropOff, boolean exact,
                             Integer distanceM, FareEstimate estimatedFare, FareEstimate minimumFare,
                             String source, String reviewStatus) {
    }

    /**
     * @param name        the stop, or the terminal name when only the terminal matched
     * @param matchedBy   stop, alias, street or terminal
     * @param matchedText the name, alias, street or terminal that matched what was typed
     * @param exact       false when only part of the name matched
     * @param stopOrder   null for a terminal
     * @param matchMethod how the stop got on this route (see the route details); null for a terminal
     */
    public record MatchedPlace(String name, String matchedBy, String matchedText, boolean exact, Integer stopOrder,
                               String streetName, Double latitude, Double longitude, String matchMethod) {
    }
}
