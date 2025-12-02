package com.jeeps.backend.repository;

import com.jeeps.backend.model.Favorite;
import com.jeeps.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserOrderByCreatedAtDesc(User user);
    Optional<Favorite> findByUserAndRouteCode(User user, String routeCode);
    boolean existsByUserAndRouteCode(User user, String routeCode);
    void deleteByUserAndRouteCode(User user, String routeCode);
}