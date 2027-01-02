package com.jeeps.backend.controller;

import com.jeeps.backend.dto.RatingResponse;
import com.jeeps.backend.dto.ReviewRequestDTO;
import com.jeeps.backend.dto.UpdateReviewRequestDTO;
import com.jeeps.backend.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/{routeCode}")
    public Map<String, Object> getRouteReviews(@PathVariable String routeCode) {
        return Map.of("success", true, "reviews", reviewService.getRouteReviews(routeCode));
    }

    @GetMapping("/{routeCode}/rating")
    public RatingResponse getRouteRating(@PathVariable String routeCode) {
        return reviewService.getRouteRating(routeCode);
    }

    @GetMapping("/user/my-reviews")
    public Map<String, Object> getMyReviews(@AuthenticationPrincipal Long userId) {
        return Map.of("success", true, "reviews", reviewService.getUserReviews(userId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> addReview(@Valid @RequestBody ReviewRequestDTO request, @AuthenticationPrincipal Long userId) {
        return Map.of("success", true, "message", "Review added successfully",
                "review", reviewService.addReview(request, userId));
    }

    @PutMapping("/{reviewId}")
    public Map<String, Object> updateReview(@PathVariable Long reviewId, @Valid @RequestBody UpdateReviewRequestDTO request,
                                            @AuthenticationPrincipal Long userId) {
        return Map.of("success", true, "message", "Review updated successfully",
                "review", reviewService.updateReview(reviewId, request, userId));
    }

    @DeleteMapping("/{reviewId}")
    public Map<String, Object> deleteReview(@PathVariable Long reviewId, @AuthenticationPrincipal Long userId) {
        reviewService.deleteReview(reviewId, userId);
        return Map.of("success", true, "message", "Review deleted successfully");
    }
}
