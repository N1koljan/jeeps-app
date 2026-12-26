package com.jeeps.backend.dto;

/** @param averageRating null when there are no reviews */
public record RatingResponse(boolean success, Double averageRating, long totalReviews) {
}
