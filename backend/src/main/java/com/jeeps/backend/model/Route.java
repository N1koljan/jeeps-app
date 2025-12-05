package com.jeeps.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "routes")
@Data
@NoArgsConstructor
@AllArgsConstructor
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

    @Column(name = "base_fare", length = 20)
    private String baseFare;

    @Column(length = 20)
    private String distance;

    @Column(name = "travel_time", length = 50)
    private String travelTime;

    @Column(length = 50)
    private String schedule;

    @Column(name = "total_stops")
    private Integer totalStops;

    @Column(columnDefinition = "TEXT")
    private String stops; // Store as JSON string or comma-separated

    @Column(name = "rating")
    private Double rating = 5.0;
}