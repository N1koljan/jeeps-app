package com.jeeps.backend.service;

import com.jeeps.backend.IntegrationTest;
import com.jeeps.backend.repository.FareRateRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;

@Transactional
class FareServiceTest extends IntegrationTest {

    @Autowired
    private FareRateRepository repository;

    private FareService on(String instant) {
        return new FareService(repository, Clock.fixed(Instant.parse(instant), ZoneId.of("Asia/Manila")));
    }

    @Test
    void usesTheLatestRateThatHasStarted() {
        jdbc.update("INSERT INTO fare_rates (vehicle_type, base_fare, base_km, rate_per_km, discount_percent, effective_date, source_url) VALUES ('traditional', 15, 4, 2, 20, DATE '2027-01-01', 'test')");
        // 1 January starts at 16:00 UTC the day before in the Philippines
        assertThat(on("2026-12-31T15:59:59Z").ratesToday().get("traditional").getBaseFare()).isEqualByComparingTo("14");
        assertThat(on("2026-12-31T16:00:00Z").ratesToday().get("traditional").getBaseFare()).isEqualByComparingTo("15");
        assertThat(on("2026-12-31T16:00:00Z").ratesToday().get("modern").getBaseFare()).isEqualByComparingTo("17");
        assertThat(on("2026-09-27T15:59:59Z").ratesToday()).isEmpty();
    }
}
