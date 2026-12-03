package com.appliancexray.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "manufacturers")
public class Manufacturer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String name;

    @Column(name = "normalized_name", nullable = false, unique = true, length = 120)
    private String normalizedName;

    @Column(length = 80)
    private String country;

    @Column(name = "is_educational_provider", nullable = false)
    private boolean educationalProvider;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Manufacturer() {
    }

    public Manufacturer(String name, String country, boolean educationalProvider) {
        this.name = name;
        this.normalizedName = normalize(name);
        this.country = country;
        this.educationalProvider = educationalProvider;
    }

    public static String normalize(String raw) {
        return raw == null ? "" : raw.trim().toUpperCase().replaceAll("[^A-Z0-9]+", "");
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) {
        this.name = name;
        this.normalizedName = normalize(name);
    }
    public String getNormalizedName() { return normalizedName; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public boolean isEducationalProvider() { return educationalProvider; }
    public void setEducationalProvider(boolean educationalProvider) { this.educationalProvider = educationalProvider; }
    public Instant getCreatedAt() { return createdAt; }
}
