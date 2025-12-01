package com.example.jeeps.controller;

import com.example.jeeps.dto.LoginRequest; // Required for receiving login data
import com.example.jeeps.model.User;
import com.example.jeeps.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager; // Required for login process
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for handling authentication requests (Sign Up, Sign In).
 */
@RestController
@RequestMapping("/api/auth") 
// Comprehensive CORS configuration to allow local React servers (3000, 5173)
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"}) 
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager; // Required for Login

    // Constructor must now inject both dependencies
    public AuthController(UserService userService, AuthenticationManager authenticationManager) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
    }

    /**
     * Handles the POST request from the React sign-up form.
     * URL: POST http://localhost:8080/api/auth/signup
     */
    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody User signUpRequest) {
        try {
            userService.registerNewUser(signUpRequest);
            return new ResponseEntity<>("User registered successfully!", HttpStatus.CREATED);
            
        } catch (IllegalStateException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
            
        } catch (Exception e) {
            System.err.println("Registration Error: " + e.getMessage());
            return new ResponseEntity<>("Registration failed due to an internal server error.", 
                                         HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Handles user login request.
     * URL: POST http://localhost:8080/api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            // Spring Security handles checking the password hash against the DB record.
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    // Pass email to the 'username' slot, which is mapped in SecurityConfig
                    loginRequest.getEmail(),
                    loginRequest.getPassword()
                )
            );
            
            // If authentication succeeds, return OK status.
            return new ResponseEntity<>("User logged in successfully!", HttpStatus.OK);
            
        } catch (AuthenticationException e) {
            // Catches exceptions like BadCredentialsException (incorrect password/email)
            return new ResponseEntity<>("Invalid email or password.", HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
             System.err.println("Login Error: " + e.getMessage());
            return new ResponseEntity<>("An internal server error occurred during login.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}