package com.jeeps.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Official fare rates. Written only by migrations. */
@Entity
@Table(name = "fare_rates")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class FareRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** traditional or modern */
    @Column(name = "vehicle_type", nullable = false, columnDefinition = "text")
    private String vehicleType;

    @Column(name = "base_fare", nullable = false, precision = 6, scale = 2)
    private BigDecimal baseFare;

    @Column(name = "base_km", nullable = false, precision = 5, scale = 2)
    private BigDecimal baseKm;

    @Column(name = "rate_per_km", nullable = false, precision = 6, scale = 2)
    private BigDecimal ratePerKm;

    @Column(name = "discount_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal discountPercent;

    @Column(name = "effective_date", nullable = false)
    private LocalDate effectiveDate;

    @Column(name = "source_url", nullable = false, columnDefinition = "text")
    private String sourceUrl;
}
