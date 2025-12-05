package com.jeeps.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RouteSuggestion {
    private String routeCode;
    private String routeName;
    private String type;  // "route" or "location"
}