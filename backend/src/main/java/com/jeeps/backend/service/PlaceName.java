package com.jeeps.backend.service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

/**
 * A place name split into words, so that case, accents, punctuation and short forms do not matter:
 * "CIT-U" equals "CITU", and "Colon St." equals "Colon Street".
 */
public record PlaceName(List<String> words, String compact) {

    public enum Match { EXACT, PARTIAL, PREFIX, NONE }

    static final int MIN_LETTERS = 3;

    private static final Map<String, String> SHORT_FORMS = Map.ofEntries(
            Map.entry("st", "street"), Map.entry("ave", "avenue"), Map.entry("av", "avenue"), Map.entry("rd", "road"),
            Map.entry("blvd", "boulevard"), Map.entry("ext", "extension"), Map.entry("hwy", "highway"), Map.entry("brgy", "barangay"),
            Map.entry("univ", "university"), Map.entry("elem", "elementary"), Map.entry("natl", "national"));

    /** Words that alone do not say which place is meant. */
    private static final Set<String> GENERIC = Set.of(
            "cebu", "city", "street", "avenue", "road", "boulevard", "extension", "highway", "barangay", "mall", "center", "centre", "market",
            "public", "supermarket", "school", "elementary", "high", "national", "university", "college", "campus", "institute", "hospital",
            "medical", "church", "chapel", "hall", "hotel", "terminal", "station", "stop", "bus", "jeepney", "jeep", "puj", "north", "south",
            "east", "west", "old", "new", "the", "of", "de", "la", "and", "san", "santa", "saint", "sa");

    public static PlaceName of(String text) {
        String plain = Normalizer.normalize(text, Normalizer.Form.NFD).replaceAll("[\\p{M}'’]", "").toLowerCase(Locale.ROOT);
        List<String> words = Stream.of(plain.split("[^a-z0-9]+")).filter(w -> !w.isEmpty())
                .map(w -> SHORT_FORMS.getOrDefault(w, w)).toList();
        return new PlaceName(words, String.join("", words));
    }

    /**
     * How this typed name fits a place. PARTIAL needs whole words in a row, so "Colon" fits "Metro Colon" but not
     * "Colonnade Mall". PREFIX is for suggestions only: the typed text starts a word of the name.
     */
    public Match match(PlaceName place) {
        if (compact.isEmpty()) return Match.NONE;
        if (compact.equals(place.compact)) return Match.EXACT;
        Match best = Match.NONE;
        for (int i = 0; i < place.words.size(); i++) {
            StringBuilder run = new StringBuilder();
            for (int j = i; j < place.words.size() && run.length() < compact.length(); j++) run.append(place.words.get(j));
            if (run.toString().equals(compact)) return Match.PARTIAL;
            if (run.toString().startsWith(compact)) best = Match.PREFIX;
        }
        return best;
    }

    public boolean isTooShort() {
        return compact.length() < MIN_LETTERS;
    }

    public boolean isGeneric() {
        return GENERIC.containsAll(words);
    }
}
