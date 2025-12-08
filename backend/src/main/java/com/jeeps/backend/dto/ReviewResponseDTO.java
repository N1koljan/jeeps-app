package com.jeeps.backend.dto;

import com.jeeps.backend.model.Review;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponseDTO {
    private Long id;
    private String routeCode;
    private String routeName;  // NEW: Full route name
    private Long userId;
    private String userName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructor from Review entity
    public ReviewResponseDTO(Review review, String routeName) {
        this.id = review.getId();
        this.routeCode = review.getRouteCode();
        this.routeName = routeName;
        this.userId = review.getUserId();
        this.userName = review.getUserName();
        this.rating = review.getRating();
        this.comment = review.getComment();
        this.createdAt = review.getCreatedAt();
        this.updatedAt = review.getUpdatedAt();
    }
}