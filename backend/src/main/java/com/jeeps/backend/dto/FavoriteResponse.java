package com.jeeps.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FavoriteResponse {
    private Long id;
    private String routeCode;
    private String routeName;
    private String area;
    private String baseFare;
    private String distance;
    private LocalDateTime createdAt;
}