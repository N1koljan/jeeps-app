package com.jeeps.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record AddFavoriteRequest(@NotBlank(message = "Route code is required") String routeCode) {
}
