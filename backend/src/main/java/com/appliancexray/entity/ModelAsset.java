package com.appliancexray.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "model_assets")
public class ModelAsset {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "asset_code", nullable = false, unique = true, length = 100)
    private String assetCode;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "asset_url", nullable = false, length = 500)
    private String assetUrl;

    @Column(name = "file_format", nullable = false, length = 32)
    private String fileFormat = "GLB";

    @Column(name = "source_description", nullable = false, length = 1000)
    private String sourceDescription;

    @Column(name = "detail_level_summary", nullable = false, length = 1000)
    private String detailLevelSummary;

    @Column(name = "max_hierarchy_depth", nullable = false)
    private int maxHierarchyDepth;

    @Column(name = "selectable_part_count", nullable = false)
    private int selectablePartCount;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    @Column(name = "blender_script_path", length = 500)
    private String blenderScriptPath;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public ModelAsset() {
    }

    public ModelAsset(
            String assetCode,
            String fileName,
            String assetUrl,
            String sourceDescription,
            String detailLevelSummary,
            int maxHierarchyDepth,
            int selectablePartCount,
            String blenderScriptPath) {
        this.assetCode = assetCode;
        this.fileName = fileName;
        this.assetUrl = assetUrl;
        this.sourceDescription = sourceDescription;
        this.detailLevelSummary = detailLevelSummary;
        this.maxHierarchyDepth = maxHierarchyDepth;
        this.selectablePartCount = selectablePartCount;
        this.blenderScriptPath = blenderScriptPath;
    }

    public Long getId() { return id; }
    public String getAssetCode() { return assetCode; }
    public void setAssetCode(String assetCode) { this.assetCode = assetCode; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public String getAssetUrl() { return assetUrl; }
    public void setAssetUrl(String assetUrl) { this.assetUrl = assetUrl; }
    public String getFileFormat() { return fileFormat; }
    public void setFileFormat(String fileFormat) { this.fileFormat = fileFormat; }
    public String getSourceDescription() { return sourceDescription; }
    public void setSourceDescription(String sourceDescription) { this.sourceDescription = sourceDescription; }
    public String getDetailLevelSummary() { return detailLevelSummary; }
    public void setDetailLevelSummary(String detailLevelSummary) { this.detailLevelSummary = detailLevelSummary; }
    public int getMaxHierarchyDepth() { return maxHierarchyDepth; }
    public void setMaxHierarchyDepth(int maxHierarchyDepth) { this.maxHierarchyDepth = maxHierarchyDepth; }
    public int getSelectablePartCount() { return selectablePartCount; }
    public void setSelectablePartCount(int selectablePartCount) { this.selectablePartCount = selectablePartCount; }
    public Long getFileSizeBytes() { return fileSizeBytes; }
    public void setFileSizeBytes(Long fileSizeBytes) { this.fileSizeBytes = fileSizeBytes; }
    public String getBlenderScriptPath() { return blenderScriptPath; }
    public void setBlenderScriptPath(String blenderScriptPath) { this.blenderScriptPath = blenderScriptPath; }
    public Instant getCreatedAt() { return createdAt; }
}
