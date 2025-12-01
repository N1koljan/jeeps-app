package com.example.jeeps.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Represents the 'users' table in the MySQL database.
 * Lombok annotations have been replaced with explicit getters, setters,
 * and constructors to ensure compatibility across all IDE setups.
 */
@Entity
@Table(name = "users")
public class User {

    /**
     * Unique identifier for the user.
     * @Id marks it as the primary key.
     * @GeneratedValue specifies how the ID is generated (auto-increment in MySQL).
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String email; 
    private String password; 
    
    // 1. Default No-Argument Constructor (Required by JPA)
    public User() {}

    // 2. All-Argument Constructor (Optional, but useful)
    public User(String username, String email, String password) {
        this.username = username;
        this.email = email;
        this.password = password;
    }

    // 3. Getters and Setters (Required by UserService)

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}