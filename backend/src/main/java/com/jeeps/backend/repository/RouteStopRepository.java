package com.jeeps.backend.repository;

import com.jeeps.backend.model.RouteStop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface RouteStopRepository extends JpaRepository<RouteStop, Long> {

    @Query("SELECT s FROM RouteStop s JOIN FETCH s.stop WHERE s.direction.route.id = :routeId ORDER BY s.direction.id, s.stopOrder")
    List<RouteStop> findByRouteId(Long routeId);

    @Query("""
            SELECT s FROM RouteStop s JOIN FETCH s.stop JOIN FETCH s.direction d JOIN FETCH d.route
            WHERE s.stop.id IN :stopIds OR s.streetName IN :streets
            ORDER BY d.id, s.stopOrder
            """)
    List<RouteStop> findByStopsOrStreets(Collection<Long> stopIds, Collection<String> streets);

    @Query("SELECT s.direction.id AS directionId, MAX(s.stopOrder) AS lastOrder FROM RouteStop s WHERE s.direction.id IN :directionIds GROUP BY s.direction.id")
    List<LastStop> findLastStops(Collection<Long> directionIds);

    interface LastStop {
        Long getDirectionId();

        Integer getLastOrder();
    }

    @Query("SELECT DISTINCT s.streetName FROM RouteStop s WHERE s.streetName IS NOT NULL")
    List<String> findStreetNames();
}
