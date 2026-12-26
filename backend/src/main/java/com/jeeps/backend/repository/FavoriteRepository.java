package com.jeeps.backend.repository;

import com.jeeps.backend.model.Favorite;
import com.jeeps.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserOrderByCreatedAtDescIdDesc(User user);
    boolean existsByUserAndRouteCode(User user, String routeCode);
    long deleteByUserAndRouteCode(User user, String routeCode);
}