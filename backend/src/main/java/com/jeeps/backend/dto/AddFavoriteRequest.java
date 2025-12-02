package com.jeeps.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AddFavoriteRequest {
    private String routeCode;
    private String routeName;
    private String area;
    private String baseFare;
    private String distance;
}