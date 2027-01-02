package com.jeeps.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.Map;

/**
 * The body of every error.
 *
 * @param message same text as error; the review pages read this name
 * @param fields  one message for each invalid field, only for validation errors
 */
public record ErrorResponse(String error, String message, @JsonInclude(JsonInclude.Include.NON_NULL) Map<String, String> fields) {

    public static ErrorResponse of(String error) {
        return new ErrorResponse(error, error, null);
    }
}
