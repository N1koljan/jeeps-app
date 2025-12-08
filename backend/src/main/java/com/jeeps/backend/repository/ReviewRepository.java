package com.jeeps.backend.repository;

import com.jeeps.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("SELECT r FROM Review r LEFT JOIN FETCH r.route WHERE r.routeCode = :routeCode ORDER BY r.createdAt DESC")
    List<Review> findByRouteCodeOrderByCreatedAtDesc(@Param("routeCode") String routeCode);

    Optional<Review> findByRouteCodeAndUserId(String routeCode, Long userId);

    boolean existsByRouteCodeAndUserId(String routeCode, Long userId);

    // UPDATE THIS: Fetch reviews with route information
    @Query("SELECT r FROM Review r LEFT JOIN FETCH r.route WHERE r.userId = :userId ORDER BY r.createdAt DESC")
    List<Review> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.routeCode = :routeCode")
    Double calculateAverageRating(@Param("routeCode") String routeCode);

    Long countByRouteCode(String routeCode);
}