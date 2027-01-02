package com.jeeps.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;

/** A stop in one direction. The same stop can appear more than once. Written only by migrations. */
@Entity
@Table(name = "route_stops")
@Getter
public class RouteStop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "direction_id", nullable = false)
    private RouteDirection direction;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "stop_id", nullable = false)
    private Stop stop;

    @Column(name = "stop_order", nullable = false)
    private Integer stopOrder;

    /** Null when unknown. */
    @Column(name = "distance_from_start_m")
    private Integer distanceFromStartM;

    /** osm_member, inferred_from_path, name_match or legacy */
    @Column(name = "match_method", nullable = false, columnDefinition = "text")
    private String matchMethod;

    /** The road the route uses at this stop. */
    @Column(name = "street_name", columnDefinition = "text")
    private String streetName;
}
