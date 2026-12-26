package com.jeeps.backend.service;

import com.jeeps.backend.dto.ProfileResponse;
import com.jeeps.backend.dto.UpdateProfileRequest;
import com.jeeps.backend.exception.ApiException;
import com.jeeps.backend.model.User;
import com.jeeps.backend.repository.UserRepository;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class UserService {

    private static final Set<String> EMAIL_CONSTRAINTS = Set.of("users_email_lower_key", "uk6dotkott2kjsp8vw4d0m25fb7");
    private static final String EMAIL_EXISTS = "Email already exists";
    private static final String USERNAME_EXISTS = "Username already exists";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /** @param email from the token */
    public User findUser(String email) {
        return userRepository.findByEmail(Emails.normalize(email))
                .orElseThrow(() -> ApiException.notFound("User not found"));
    }

    @Transactional
    public User createUser(String username, String email, String password) {
        String normalEmail = Emails.normalize(email);
        if (userRepository.existsByEmail(normalEmail)) throw ApiException.badRequest(EMAIL_EXISTS);
        if (userRepository.existsByUsername(username)) throw ApiException.badRequest(USERNAME_EXISTS);

        User user = new User();
        user.setUsername(username);
        user.setEmail(normalEmail);
        user.setPassword(encode(password));
        user.setIsActive(true);
        return save(user);
    }

    public ProfileResponse getProfile(String email) {
        return toProfile(findUser(email));
    }

    @Transactional
    public ProfileResponse updateProfile(String currentEmail, UpdateProfileRequest request) {
        User user = findUser(currentEmail);

        String username = request.getUsername();
        if (username != null && !username.isEmpty() && !username.equals(user.getUsername())) {
            if (userRepository.existsByUsername(username)) throw ApiException.badRequest(USERNAME_EXISTS);
            user.setUsername(username);
        }

        String email = Emails.normalize(request.getEmail());
        if (email != null && !email.isEmpty() && !email.equals(user.getEmail())) {
            if (userRepository.existsByEmail(email)) throw ApiException.badRequest(EMAIL_EXISTS);
            user.setEmail(email);
        }

        if (request.getCurrentPassword() != null && request.getNewPassword() != null) {
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw ApiException.badRequest("Current password is incorrect");
            }
            user.setPassword(encode(request.getNewPassword()));
        }
        return toProfile(save(user));
    }

    /** The account stays in the database, with its favorites and reviews. */
    @Transactional
    public void deactivateAccount(String email) {
        findUser(email).setIsActive(false);
    }

    /** Two requests at the same moment can both pass the checks above; then the database refuses the second one. */
    private User save(User user) {
        try {
            return userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            String constraint = e.getCause() instanceof ConstraintViolationException c ? c.getConstraintName() : null;
            throw ApiException.badRequest(EMAIL_CONSTRAINTS.contains(String.valueOf(constraint)) ? EMAIL_EXISTS : USERNAME_EXISTS);
        }
    }

    private String encode(String password) {
        try {
            return passwordEncoder.encode(password);
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Password is too long"); // BCrypt uses at most 72 bytes
        }
    }

    private static ProfileResponse toProfile(User user) {
        return new ProfileResponse(user.getId(), user.getUsername(), user.getEmail(), user.getIsActive(),
                user.getCreatedAt(), user.getUpdatedAt());
    }
}
