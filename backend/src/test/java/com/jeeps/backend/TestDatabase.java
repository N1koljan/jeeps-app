package com.jeeps.backend;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.concurrent.atomic.AtomicInteger;

/** One embedded PostgreSQL 17 for the whole test run, on this computer only. Every test class gets its own empty database in it. */
public final class TestDatabase {

    private static final EmbeddedPostgres SERVER = start();
    private static final AtomicInteger COUNT = new AtomicInteger();

    private TestDatabase() {
    }

    private static EmbeddedPostgres start() {
        try {
            return EmbeddedPostgres.builder().start();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** @return the address of a new, empty database */
    public static String createEmpty() {
        String name = "test_" + COUNT.incrementAndGet();
        connect(SERVER.getJdbcUrl("postgres", "postgres")).execute("CREATE DATABASE " + name);
        return SERVER.getJdbcUrl("postgres", name);
    }

    public static JdbcTemplate connect(String url) {
        return new JdbcTemplate(new DriverManagerDataSource(url));
    }
}
