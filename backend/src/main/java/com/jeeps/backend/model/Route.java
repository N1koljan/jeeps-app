package com.jeeps.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;

/**
 * A jeepney route. Written only by migrations. The old columns base_fare, distance, stops, total_stops and rating
 * are left out on purpose: they have no source and are no longer used.
 */
@Entity
@Table(name = "routes")
@Getter
public class Route {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "route_code", unique = true, nullable = false, length = 20)
    private String routeCode;

    @Column(name = "route_name", nullable = false, length = 200)
    private String routeName;

    @Column(length = 50)
    private String area;

    /** Unverified. */
    @Column(name = "travel_time", length = 50)
    private String travelTime;

    /** Unverified. */
    @Column(length = 50)
    private String schedule;

    /** traditional or modern; decides the fare rate */
    @Column(name = "vehicle_type", nullable = false, columnDefinition = "text")
    private String vehicleType;

    /** Position in the popular list, or null. */
    @Column(name = "featured_order")
    private Integer featuredOrder;
}
