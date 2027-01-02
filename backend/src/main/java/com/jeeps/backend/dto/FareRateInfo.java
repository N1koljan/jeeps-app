package com.jeeps.backend.dto;

import com.jeeps.backend.model.FareRate;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FareRateInfo(BigDecimal baseFare, BigDecimal baseKm, BigDecimal ratePerKm, BigDecimal discountPercent,
                           LocalDate effectiveDate, String sourceUrl) {

    public static FareRateInfo of(FareRate rate) {
        return new FareRateInfo(rate.getBaseFare(), rate.getBaseKm(), rate.getRatePerKm(), rate.getDiscountPercent(),
                rate.getEffectiveDate(), rate.getSourceUrl());
    }
}
