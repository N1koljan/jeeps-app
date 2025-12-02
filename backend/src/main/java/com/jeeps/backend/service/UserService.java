package com.jeeps.backend.service;

import com.jeeps.backend.dto.ProfileResponse;
import com.jeeps.backend.dto.UpdateProfileRequest;
import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Get user profile by email (from JWT token)
     */
    public ProfileResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToProfileResponse(user);
    }

    /**
     * Update user profile
     */
    @Transactional
    public ProfileResponse updateProfile(String currentUserEmail, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Update username if provided and different
        if (request.getUsername() != null && !request.getUsername().isEmpty()) {
            if (!request.getUsername().equals(user.getUsername())) {
                // Check if new username is already taken
                if (userRepository.existsByUsername(request.getUsername())) {
                    throw new RuntimeException("Username already taken");
                }
                user.setUsername(request.getUsername());
            }
        }

        // Update email if provided and different
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (!request.getEmail().equals(user.getEmail())) {
                // Check if new email is already taken
                if (userRepository.existsByEmail(request.getEmail())) {
                    throw new RuntimeException("Email already taken");
                }
                user.setEmail(request.getEmail());
            }
        }

        // Update password if both current and new password are provided
        if (request.getCurrentPassword() != null && request.getNewPassword() != null) {
            // Verify current password
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new RuntimeException("Current password is incorrect");
            }
            // Set new password
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        User updatedUser = userRepository.save(user);
        return mapToProfileResponse(updatedUser);
    }

    /**
     * Deactivate user account (soft delete)
     */
    @Transactional
    public void deactivateAccount(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setIsActive(false);
        userRepository.save(user);
    }

    /**
     * Helper method to map User entity to ProfileResponse DTO
     */
    private ProfileResponse mapToProfileResponse(User user) {
        return new ProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getIsActive(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}