package com.jeeps.backend.service;

import java.util.Locale;

/** Emails are compared and stored without surrounding spaces and in lower case. */
public final class Emails {

    private Emails() {
    }

    public static String normalize(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }
}
