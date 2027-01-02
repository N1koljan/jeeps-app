package com.jeeps.backend.repository;

import com.jeeps.backend.model.Route;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RouteRepository extends JpaRepository<Route, Long> {

    Optional<Route> findByRouteCodeIgnoreCase(String routeCode);

    List<Route> findByRouteCodeInOrderByRouteCode(Collection<String> routeCodes);

    List<Route> findAllByOrderByRouteCode();

    List<Route> findByFeaturedOrderNotNullOrderByFeaturedOrder();

    List<Route> findByRouteCodeContainingIgnoreCaseOrRouteNameContainingIgnoreCaseOrAreaContainingIgnoreCaseOrderByRouteCode(
            String code, String name, String area);

    List<Route> findTop5ByRouteCodeContainingIgnoreCaseOrRouteNameContainingIgnoreCaseOrderByRouteCode(String code, String name);
}
