package com.jeeps.backend.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jeeps.backend.dto.ErrorResponse;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;

import java.io.IOException;

/** The usual error body, for errors before a controller is reached. */
@Component
class ErrorWriter {

    private final ObjectMapper objectMapper;

    ErrorWriter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    void write(HttpServletResponse response, HttpStatus status, String text) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), ErrorResponse.of(text));
    }
}
