package com.example.jeeps.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.ComponentScan; // <-- NEW IMPORT

@SpringBootApplication(exclude = { 
    SecurityAutoConfiguration.class, 
    UserDetailsServiceAutoConfiguration.class 
})
@EnableJpaRepositories(basePackages = "com.example.jeeps.repository")
@EntityScan(basePackages = "com.example.jeeps.model")
// <-- ADD THIS LINE: Explicitly tells Spring to scan ALL custom packages
@ComponentScan(basePackages = {"com.example.jeeps.controller", "com.example.jeeps.service", "com.example.jeeps.config", "com.example.jeeps.repository"}) 
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

}
