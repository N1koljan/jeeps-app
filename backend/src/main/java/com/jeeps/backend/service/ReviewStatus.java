package com.jeeps.backend.service;

import com.jeeps.backend.model.RouteDirection;

import java.util.Collection;

/** The review status of a whole variant or route, from its parts. */
final class ReviewStatus {

    static final String NEEDS_REVIEW = "needs_review";
    static final String IMPORTED = "imported";
    static final String VERIFIED = "verified";

    private ReviewStatus() {
    }

    /** A variant with one direction needs review, unless that direction is a loop. */
    static String ofVariant(Collection<RouteDirection> directions) {
        if (directions.size() == 1 && !directions.iterator().next().getDirection().equals("loop")) return NEEDS_REVIEW;
        return weakest(directions.stream().map(RouteDirection::getReviewStatus).toList());
    }

    static String weakest(Collection<String> statuses) {
        if (statuses.isEmpty() || statuses.contains(NEEDS_REVIEW)) return NEEDS_REVIEW;
        return statuses.stream().allMatch(VERIFIED::equals) ? VERIFIED : IMPORTED;
    }
}
