package com.jeeps.backend.dto;

import com.fasterxml.jackson.annotation.JsonUnwrapped;

import java.time.LocalDateTime;
import java.util.List;

/** The fields of RouteSummary, plus every variant with its directions and stops. */
public record RouteDetail(@JsonUnwrapped RouteSummary summary, FareRateInfo fareRate, List<Variant> variants, String attribution) {

    /** @param reviewStatus needs_review also when only one direction is known and it is not a loop */
    public record Variant(String name, String reviewStatus, List<Direction> directions) {
    }

    /**
     * @param distanceM       null when unknown
     * @param fullTripFare    estimated fare for the whole direction; null when the distance is unknown
     * @param sourceReference OpenStreetMap relation and version; null for the old list
     */
    public record Direction(String direction, String from, String to, Integer distanceM, FareEstimate fullTripFare,
                            String source, String sourceReference, String reviewStatus, LocalDateTime lastVerifiedAt,
                            List<StopItem> stops) {
    }

    /** @param distanceFromStartM null when unknown */
    public record StopItem(int order, String name, Double latitude, Double longitude, Integer distanceFromStartM,
                           String streetName, String matchMethod) {
    }
}
