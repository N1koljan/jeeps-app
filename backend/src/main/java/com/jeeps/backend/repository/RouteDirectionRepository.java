package com.jeeps.backend.repository;

import com.jeeps.backend.model.RouteDirection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface RouteDirectionRepository extends JpaRepository<RouteDirection, Long> {

    List<RouteDirection> findByRouteIdIn(Collection<Long> routeIds);

    @Query("""
            SELECT d FROM RouteDirection d JOIN FETCH d.route
            WHERE d.fromName IN :fromNames OR d.toName IN :toNames
            """)
    List<RouteDirection> findByTerminals(Collection<String> fromNames, Collection<String> toNames);

    @Query("SELECT DISTINCT d.fromName FROM RouteDirection d")
    List<String> findFromNames();

    @Query("SELECT DISTINCT d.toName FROM RouteDirection d")
    List<String> findToNames();
}
