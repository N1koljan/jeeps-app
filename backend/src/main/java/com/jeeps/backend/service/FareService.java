package com.jeeps.backend.service;

import com.jeeps.backend.model.FareRate;
import com.jeeps.backend.repository.FareRateRepository;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class FareService {

    private final FareRateRepository fareRateRepository;
    private final Clock clock;

    public FareService(FareRateRepository fareRateRepository, Clock clock) {
        this.fareRateRepository = fareRateRepository;
        this.clock = clock;
    }

    /** Today's rate for each vehicle type. */
    public Map<String, FareRate> ratesToday() {
        return fareRateRepository.findRatesInEffect(LocalDate.now(clock)).stream()
                .collect(Collectors.toMap(FareRate::getVehicleType, Function.identity()));
    }
}
