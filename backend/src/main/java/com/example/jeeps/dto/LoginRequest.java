package com.example.jeeps.dto;

import lombok.Data;

/**
 * Data Transfer Object (DTO) used to receive credentials 
 * from the frontend login form.
 */
@Data // Generates getters and setters for the fields
public class LoginRequest {
    private String email;
    private String password;
}