package com.jeeps.backend.service;

import com.jeeps.backend.dto.AuthResponse;
import com.jeeps.backend.dto.SignInRequest;
import com.jeeps.backend.dto.SignUpRequest;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.UserRepository;
import com.jeeps.backend.security.JwtUtil;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class AuthService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    // @Lazy breaks the circular dependency with SecurityConfig
    public AuthService(UserRepository userRepository, @Lazy UserService userService, JwtUtil jwtUtil,
                       @Lazy AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    /** A deactivated account is returned as disabled: it cannot sign in, and JwtAuthenticationFilter ignores its tokens. */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(Emails.normalize(email))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .authorities(new String[0])
                .disabled(Boolean.FALSE.equals(user.getIsActive())) // no value counts as active
                .build();
    }

    public AuthResponse signUp(SignUpRequest request) {
        return toResponse(userService.createUser(request.getUsername(), request.getEmail(), request.getPassword()));
    }

    public AuthResponse signIn(SignInRequest request) {
        try {
            String email = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())).getName();
            return toResponse(userService.findUser(email));
        } catch (AuthenticationException e) {
            // The same answer for a wrong password, an unknown email and a deactivated account.
            throw ApiException.badRequest("Invalid email or password");
        }
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(jwtUtil.generateToken(user.getEmail()), user.getId(), user.getUsername(), user.getEmail());
    }
}
