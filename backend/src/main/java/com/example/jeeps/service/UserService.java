package com.example.jeeps.service;

import com.example.jeeps.model.User;
import com.example.jeeps.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
/**
 * The Service layer handles the business logic, such as validation 
 * and password encoding before persisting the data.
 */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Spring automatically injects the Repository and PasswordEncoder
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Registers a new user.
     * @param user The incoming User object containing raw password.
     * @return The saved User object.
     * @throws IllegalStateException if username or email is already taken.
     */
    public User registerNewUser(User user) throws IllegalStateException {
        
        // 1. Validation: Check if the username or email already exists
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalStateException("Username is already taken.");
        }
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalStateException("Email address is already in use.");
        }

        // 2. Security: Hash the raw password using BCrypt
        String encodedPassword = passwordEncoder.encode(user.getPassword());
        user.setPassword(encodedPassword);

        // 3. Persistence: Save the user to the MySQL database
        return userRepository.save(user);
    }
}