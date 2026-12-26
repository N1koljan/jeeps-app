package com.jeeps.backend.service;

import com.jeeps.backend.dto.RatingResponse;
import com.jeeps.backend.dto.ReviewRequestDTO;
import com.jeeps.backend.dto.ReviewResponseDTO;
import com.jeeps.backend.dto.UpdateReviewRequestDTO;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.model.Review;
import com.jeeps.backend.model.Route;
import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.ReviewRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ReviewService {

    private static final String ALREADY_REVIEWED = "You have already reviewed this route";

    private final ReviewRepository reviewRepository;
    private final RouteService routeService;
    private final UserService userService;

    public ReviewService(ReviewRepository reviewRepository, RouteService routeService, UserService userService) {
        this.reviewRepository = reviewRepository;
        this.routeService = routeService;
        this.userService = userService;
    }

    public List<ReviewResponseDTO> getRouteReviews(String routeCode) {
        return reviewRepository.findByRouteCodeOrderByCreatedAtDesc(routeCode).stream().map(ReviewService::toResponse).toList();
    }

    public List<ReviewResponseDTO> getUserReviews(String email) {
        return reviewRepository.findByUserIdOrderByCreatedAtDesc(userService.findUser(email).getId()).stream()
                .map(ReviewService::toResponse).toList();
    }

    public RatingResponse getRouteRating(String routeCode) {
        return reviewRepository.summarizeRatings(List.of(routeCode)).stream().findFirst()
                .map(r -> new RatingResponse(true, r.getAverage(), r.getTotal()))
                .orElse(new RatingResponse(true, null, 0));
    }

    @Transactional
    public ReviewResponseDTO addReview(ReviewRequestDTO request, String email) {
        User user = userService.findUser(email);
        Route route = routeService.findRoute(request.getRouteCode());
        if (reviewRepository.existsByRouteCodeAndUserId(route.getRouteCode(), user.getId())) throw ApiException.badRequest(ALREADY_REVIEWED);

        Review review = new Review();
        review.setRouteCode(route.getRouteCode());
        review.setUserId(user.getId());
        review.setUserName(user.getUsername());
        review.setRating(request.getRating());
        review.setComment(request.getComment());
        try {
            return new ReviewResponseDTO(reviewRepository.saveAndFlush(review), route.getRouteName());
        } catch (DataIntegrityViolationException e) {
            throw ApiException.badRequest(ALREADY_REVIEWED); // sent twice at the same moment
        }
    }

    @Transactional
    public ReviewResponseDTO updateReview(Long reviewId, UpdateReviewRequestDTO request, String email) {
        Review review = findOwnReview(reviewId, email, "You can only update your own reviews");
        review.setRating(request.getRating());
        review.setComment(request.getComment());
        return toResponse(reviewRepository.saveAndFlush(review));
    }

    @Transactional
    public void deleteReview(Long reviewId, String email) {
        reviewRepository.delete(findOwnReview(reviewId, email, "You can only delete your own reviews"));
    }

    private Review findOwnReview(Long reviewId, String email, String notYours) {
        Review review = reviewRepository.findById(reviewId).orElseThrow(() -> ApiException.notFound("Review not found"));
        if (!review.getUserId().equals(userService.findUser(email).getId())) throw ApiException.forbidden(notYours);
        return review;
    }

    private static ReviewResponseDTO toResponse(Review review) {
        return new ReviewResponseDTO(review, review.getRoute().getRouteName());
    }
}
