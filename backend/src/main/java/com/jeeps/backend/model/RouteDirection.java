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

import java.time.LocalDateTime;

/** One way of a route variant, with its own stops. Written only by migrations. The path column is not read yet. */
@Entity
@Table(name = "route_directions")
@Getter
public class RouteDirection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "route_id", nullable = false)
    private Route route;

    @Column(name = "variant_name", nullable = false, columnDefinition = "text")
    private String variantName;

    /** outbound, inbound or loop */
    @Column(nullable = false, columnDefinition = "text")
    private String direction;

    @Column(name = "from_name", nullable = false, columnDefinition = "text")
    private String fromName;

    @Column(name = "to_name", nullable = false, columnDefinition = "text")
    private String toName;

    /** Null when unknown. */
    @Column(name = "distance_m")
    private Integer distanceM;

    /** osm or legacy */
    @Column(nullable = false, columnDefinition = "text")
    private String source;

    @Column(name = "source_reference", columnDefinition = "text")
    private String sourceReference;

    @Column(name = "last_verified_at")
    private LocalDateTime lastVerifiedAt;

    /** needs_review, imported or verified */
    @Column(name = "review_status", nullable = false, columnDefinition = "text")
    private String reviewStatus;
}
