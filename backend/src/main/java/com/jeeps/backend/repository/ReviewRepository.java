package com.jeeps.backend.repository;

import com.jeeps.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("SELECT r FROM Review r LEFT JOIN FETCH r.route WHERE r.routeCode = :routeCode ORDER BY r.createdAt DESC")
    List<Review> findByRouteCodeOrderByCreatedAtDesc(@Param("routeCode") String routeCode);

    boolean existsByRouteCodeAndUserId(String routeCode, Long userId);

    @Query("SELECT r FROM Review r LEFT JOIN FETCH r.route WHERE r.userId = :userId ORDER BY r.createdAt DESC")
    List<Review> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    /** Only routes that have reviews are in the result. */
    @Query("""
            SELECT r.routeCode AS routeCode, AVG(r.rating) AS average, COUNT(r) AS total
            FROM Review r WHERE r.routeCode IN :routeCodes GROUP BY r.routeCode
            """)
    List<RatingSummary> summarizeRatings(Collection<String> routeCodes);

    interface RatingSummary {
        String getRouteCode();

        Double getAverage();

        Long getTotal();
    }
}