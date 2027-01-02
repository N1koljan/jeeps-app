package com.jeeps.backend.repository;

import com.jeeps.backend.model.FareRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface FareRateRepository extends JpaRepository<FareRate, Long> {

    /** For each vehicle type, the latest rate that has already started. */
    @Query("""
            SELECT f FROM FareRate f
            WHERE f.effectiveDate = (SELECT MAX(g.effectiveDate) FROM FareRate g
                                     WHERE g.vehicleType = f.vehicleType AND g.effectiveDate <= :today)
            """)
    List<FareRate> findRatesInEffect(LocalDate today);
}
