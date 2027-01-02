package com.jeeps.backend.service;

import com.jeeps.backend.dto.FareEstimate;
import com.jeeps.backend.model.FareRate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class FareCalculatorTest {

    private static final FareRate TRADITIONAL = rate("traditional", "14.00", "2.00");
    private static final FareRate MODERN = rate("modern", "17.00", "2.40");

    private static FareRate rate(String type, String base, String perKm) {
        return new FareRate(1L, type, new BigDecimal(base), new BigDecimal("4"), new BigDecimal(perKm), new BigDecimal("20"),
                LocalDate.of(2026, 9, 28), "https://example.com");
    }

    @ParameterizedTest
    @CsvSource({
            "0,     14.00, 11.25",
            "4000,  14.00, 11.25",
            "4062,  14.00, 11.25", // 14.124
            "4063,  14.25, 11.50", // 14.126; discounted 11.40
            "4125,  14.25, 11.50",
            "4187,  14.25, 11.50", // 14.374
            "4188,  14.50, 11.50", // 14.376; discounted 11.60
            "5000,  16.00, 12.75", // discounted 12.80
            "10635, 27.25, 21.75", // 27.27; discounted 21.80
    })
    void traditionalFares(int metres, String regular, String discounted) {
        assertThat(FareCalculator.estimate(TRADITIONAL, metres)).isEqualTo(new FareEstimate(new BigDecimal(regular), new BigDecimal(discounted), true));
    }

    @ParameterizedTest
    @CsvSource({
            "4000,  17.00, 13.50", // discounted 13.60
            "5000,  19.50, 15.50", // 19.40; discounted 15.60 from the rounded 19.50
            "10000, 31.50, 25.25", // 31.40; discounted 25.20
    })
    void modernFares(int metres, String regular, String discounted) {
        assertThat(FareCalculator.estimate(MODERN, metres)).isEqualTo(new FareEstimate(new BigDecimal(regular), new BigDecimal(discounted), true));
    }

    @Test
    void halfwayIsRoundedUp() {
        FareRate rate = rate("traditional", "14.125", "2.00");
        assertThat(FareCalculator.minimum(rate).regular()).isEqualTo("14.25");
    }

    @Test
    void anUnknownDistanceHasNoFareOnlyAMinimum() {
        assertThat(FareCalculator.estimate(TRADITIONAL, null)).isNull();
        assertThat(FareCalculator.estimate(null, 5000)).isNull();
        assertThat(FareCalculator.minimum(TRADITIONAL).regular()).isEqualTo("14.00");
    }
}
