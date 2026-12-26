package com.jeeps.backend.service;

import com.jeeps.backend.dto.FareEstimate;
import com.jeeps.backend.model.FareRate;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Fare = base fare for the first kilometres + a rate for each kilometre after that, rounded to the nearest 0.25. */
public final class FareCalculator {

    private static final BigDecimal QUARTERS = BigDecimal.valueOf(4);

    private FareCalculator() {
    }

    /** @return null when the rate or the distance is unknown: a fare is never guessed */
    public static FareEstimate estimate(FareRate rate, Integer distanceM) {
        if (rate == null || distanceM == null) return null;
        BigDecimal km = BigDecimal.valueOf(distanceM, 3);
        BigDecimal extraKm = km.subtract(rate.getBaseKm()).max(BigDecimal.ZERO);
        BigDecimal regular = roundToQuarter(rate.getBaseFare().add(extraKm.multiply(rate.getRatePerKm())));
        BigDecimal paidShare = BigDecimal.ONE.subtract(rate.getDiscountPercent().movePointLeft(2));
        return new FareEstimate(regular, roundToQuarter(regular.multiply(paidShare)));
    }

    /** The fare for any ride within the base distance. */
    public static FareEstimate minimum(FareRate rate) {
        return estimate(rate, 0);
    }

    private static BigDecimal roundToQuarter(BigDecimal amount) {
        return amount.multiply(QUARTERS).setScale(0, RoundingMode.HALF_UP).divide(QUARTERS).setScale(2);
    }
}
