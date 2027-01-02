package com.jeeps.backend.security;

import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Signs the request in when it has a good token of an active user. The principal is the user id, never the email.
 * With any other token the request goes on as logged out, so public pages still work.
 * When the database cannot be asked, the answer is 503: "Please sign in" would make the frontend drop a good session.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String PREFIX = "Bearer ";

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final ErrorWriter errorWriter;

    public JwtAuthenticationFilter(JwtUtil jwtUtil, UserRepository userRepository, ErrorWriter errorWriter) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.errorWriter = errorWriter;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith(PREFIX) && SecurityContextHolder.getContext().getAuthentication() == null) {
            Long userId = readUserId(header.substring(PREFIX.length()));
            boolean signedIn;
            try {
                signedIn = userId != null && userRepository.findById(userId).filter(User::isUsable).isPresent();
            } catch (RuntimeException e) {
                logger.error("Could not look up the user of a token", e);
                errorWriter.write(response, HttpStatus.SERVICE_UNAVAILABLE, "The service is not available right now. Please try again later.");
                return;
            }
            if (signedIn) {
                var authentication = new UsernamePasswordAuthenticationToken(userId, null, List.of());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        }
        chain.doFilter(request, response);
    }

    private Long readUserId(String token) {
        try {
            return jwtUtil.readUserId(token);
        } catch (RuntimeException e) {
            // Only the kind of problem: the message can hold parts of the token.
            logger.debug("Ignored a token: " + e.getClass().getSimpleName());
            return null;
        }
    }
}
