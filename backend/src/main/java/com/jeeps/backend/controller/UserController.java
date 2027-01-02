package com.jeeps.backend.controller;

import com.jeeps.backend.dto.ProfileResponse;
import com.jeeps.backend.dto.UpdateProfileRequest;
import com.jeeps.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ProfileResponse getProfile(@AuthenticationPrincipal Long userId) {
        return userService.getProfile(userId);
    }

    @PutMapping("/profile")
    public ProfileResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request, @AuthenticationPrincipal Long userId) {
        return userService.updateProfile(userId, request);
    }

    @DeleteMapping("/account")
    public Map<String, String> deactivateAccount(@AuthenticationPrincipal Long userId) {
        userService.deactivateAccount(userId);
        return Map.of("message", "Account deactivated successfully");
    }

    /** The client removes its token; the server keeps no sessions. */
    @PostMapping("/logout")
    public Map<String, String> logout() {
        return Map.of("message", "Logged out successfully");
    }
}
