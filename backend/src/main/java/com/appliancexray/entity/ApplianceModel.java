package com.appliancexray.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "appliance_models",
    uniqueConstraints = @UniqueConstraint(name = "uk_manufacturer_model", columnNames = {"manufacturer_id", "normalized_model_number"})
)
public class ApplianceModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "appliance_id", nullable = false)
    private Appliance appliance;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "manufacturer_id", nullable = false)
    private Manufacturer manufacturer;

    @Column(name = "model_number", nullable = false, length = 120)
    private String modelNumber;

    @Column(name = "normalized_model_number", nullable = false, length = 120)
    private String normalizedModelNumber;

    @Column(name = "display_name", nullable = false, length = 200)
    private String displayName;

    @Column(name = "is_generic", nullable = false)
    private boolean genericModel;

    @Column(name = "exact_3d_available", nullable = false)
    private boolean exact3dAvailable;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "model_asset_id")
    private ModelAsset modelAsset;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "fallback_generic_model_id")
    private ApplianceModel fallbackGenericModel;

    @Column(name = "release_year")
    private Integer releaseYear;

    @Column(length = 1000)
    private String notes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public ApplianceModel() {
    }

    public static String normalizeModel(String raw) {
        return raw == null ? "" : raw.trim().toUpperCase().replaceAll("[^A-Z0-9]+", "");
    }

    public Long getId() { return id; }
    public Appliance getAppliance() { return appliance; }
    public void setAppliance(Appliance appliance) { this.appliance = appliance; }
    public Manufacturer getManufacturer() { return manufacturer; }
    public void setManufacturer(Manufacturer manufacturer) { this.manufacturer = manufacturer; }
    public String getModelNumber() { return modelNumber; }
    public void setModelNumber(String modelNumber) {
        this.modelNumber = modelNumber;
        this.normalizedModelNumber = normalizeModel(modelNumber);
    }
    public String getNormalizedModelNumber() { return normalizedModelNumber; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public boolean isGenericModel() { return genericModel; }
    public void setGenericModel(boolean genericModel) { this.genericModel = genericModel; }
    public boolean isExact3dAvailable() { return exact3dAvailable; }
    public void setExact3dAvailable(boolean exact3dAvailable) { this.exact3dAvailable = exact3dAvailable; }
    public ModelAsset getModelAsset() { return modelAsset; }
    public void setModelAsset(ModelAsset modelAsset) { this.modelAsset = modelAsset; }
    public ApplianceModel getFallbackGenericModel() { return fallbackGenericModel; }
    public void setFallbackGenericModel(ApplianceModel fallbackGenericModel) { this.fallbackGenericModel = fallbackGenericModel; }
    public Integer getReleaseYear() { return releaseYear; }
    public void setReleaseYear(Integer releaseYear) { this.releaseYear = releaseYear; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
}
