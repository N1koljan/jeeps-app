package com.jeeps.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

@Configuration
public class TimeConfig {

    /** New fare rates start on a date in the Philippines, wherever the server runs. */
    @Bean
    public Clock clock() {
        return Clock.system(ZoneId.of("Asia/Manila"));
    }
}
