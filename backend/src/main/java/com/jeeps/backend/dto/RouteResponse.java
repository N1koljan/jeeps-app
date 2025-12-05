package com.jeeps.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RouteResponse {
    private Long id;
    private String routeCode;
    private String routeName;
    private String area;
    private String baseFare;
    private String distance;
    private String travelTime;
    private String schedule;
    private Integer totalStops;
    private List<String> stops;  // Parsed from JSON string
    private Double rating;
}