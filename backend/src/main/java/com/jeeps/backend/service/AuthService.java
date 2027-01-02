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
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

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

    /** A deactivated account is returned as disabled: it cannot sign in. */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(Emails.normalize(email))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return new Account(user);
    }

    public AuthResponse signUp(SignUpRequest request) {
        return toResponse(userService.createUser(request.getUsername(), request.getEmail(), request.getPassword()));
    }

    public AuthResponse signIn(SignInRequest request) {
        try {
            Account account = (Account) authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())).getPrincipal();
            return toResponse(userService.findUser(account.id));
        } catch (BadCredentialsException | DisabledException e) {
            // The same answer for a wrong password, an unknown email and a deactivated account. A failure of the
            // database is also an AuthenticationException, but it must stay a server error.
            throw ApiException.badRequest("Invalid email or password");
        }
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(jwtUtil.generateToken(user.getId()), user.getId(), user.getUsername(), user.getEmail());
    }

    /** Keeps the id of the account whose password was checked, so the email is not looked up a second time. */
    private static final class Account extends org.springframework.security.core.userdetails.User {
        private final Long id;

        private Account(User user) {
            super(user.getEmail(), user.getPassword(), user.isUsable(), true, true, true, List.of());
            this.id = user.getId();
        }
    }
}
