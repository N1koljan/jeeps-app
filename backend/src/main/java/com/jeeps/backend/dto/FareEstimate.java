package com.jeeps.backend.dto;

import java.math.BigDecimal;

/** An estimated fare in pesos. The fare matrix in the jeepney is what counts. */
public record FareEstimate(BigDecimal regular, BigDecimal discounted, boolean estimated) {

    public FareEstimate(BigDecimal regular, BigDecimal discounted) {
        this(regular, discounted, true);
    }
}
