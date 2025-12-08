package com.jeeps.backend.service;

import com.jeeps.backend.dto.ReviewRequestDTO;
import com.jeeps.backend.dto.UpdateReviewRequestDTO;
import com.jeeps.backend.model.Review;
import com.jeeps.backend.model.Route;
import com.jeeps.backend.repository.ReviewRepository;
import com.jeeps.backend.repository.RouteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final RouteRepository routeRepository;

    public List<Review> getRouteReviews(String routeCode) {
        return reviewRepository.findByRouteCodeOrderByCreatedAtDesc(routeCode);
    }

    @Transactional(readOnly = true)
    public List<Review> getUserReviews(Long userId) {
        // This query already has LEFT JOIN FETCH r.route, so it should load the route
        return reviewRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Map<String, Object> getRouteRating(String routeCode) {
        Double averageRating = reviewRepository.calculateAverageRating(routeCode);
        Long totalReviews = reviewRepository.countByRouteCode(routeCode);

        Map<String, Object> result = new HashMap<>();
        result.put("averageRating", averageRating != null ? averageRating : 0.0);
        result.put("totalReviews", totalReviews != null ? totalReviews : 0L);

        return result;
    }

    @Transactional
    public Review addReview(ReviewRequestDTO reviewDTO, Long userId, String userName) {
        // Check if user has already reviewed this route
        if (reviewRepository.existsByRouteCodeAndUserId(reviewDTO.getRouteCode(), userId)) {
            throw new IllegalStateException("You have already reviewed this route");
        }

        // Verify route exists
        Route route = routeRepository.findByRouteCode(reviewDTO.getRouteCode())
                .orElseThrow(() -> new IllegalArgumentException("Route not found"));

        Review review = new Review();
        review.setRouteCode(reviewDTO.getRouteCode());
        review.setUserId(userId);
        review.setUserName(userName);
        review.setRating(reviewDTO.getRating());
        review.setComment(reviewDTO.getComment());

        return reviewRepository.save(review);
    }

    @Transactional
    public Review updateReview(Long reviewId, UpdateReviewRequestDTO reviewDTO, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found"));

        if (!review.getUserId().equals(userId)) {
            throw new SecurityException("You can only update your own reviews");
        }

        review.setRating(reviewDTO.getRating());
        review.setComment(reviewDTO.getComment());

        return reviewRepository.save(review);
    }

    @Transactional
    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found"));

        if (!review.getUserId().equals(userId)) {
            throw new SecurityException("You can only delete your own reviews");
        }

        reviewRepository.delete(review);
    }
}