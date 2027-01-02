package com.jeeps.backend.dto;

import com.jeeps.backend.service.Emails;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SignInRequest {

    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    public void setEmail(String email) {
        this.email = Emails.normalize(email); // before validation, so spaces around it are fine
    }
}
