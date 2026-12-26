package com.jeeps.backend.service;

import org.junit.jupiter.api.Test;

import java.util.Locale;

import static org.assertj.core.api.Assertions.assertThat;

class EmailsTest {

    @Test
    void trimsAndLowersCaseInAnyLanguageSetting() {
        Locale before = Locale.getDefault();
        try {
            Locale.setDefault(Locale.forLanguageTag("tr")); // Turkish lower case of I is not i
            assertThat(Emails.normalize("  ILOILO@Example.COM ")).isEqualTo("iloilo@example.com");
        } finally {
            Locale.setDefault(before);
        }
        assertThat(Emails.normalize(null)).isNull();
    }
}
