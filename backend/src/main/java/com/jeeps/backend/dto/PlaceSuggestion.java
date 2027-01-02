package com.jeeps.backend.dto;

/**
 * @param name        what to put in the search box
 * @param type        stop, street or terminal
 * @param matchedText the alias that matched, when it is not the name itself; else the name
 */
public record PlaceSuggestion(String name, String type, String matchedText) {
}
