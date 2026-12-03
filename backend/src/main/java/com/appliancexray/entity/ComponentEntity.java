package com.appliancexray.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "components",
    uniqueConstraints = @UniqueConstraint(name = "uk_model_component_code", columnNames = {"appliance_model_id", "component_code"})
)
public class ComponentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "appliance_model_id", nullable = false)
    private ApplianceModel applianceModel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private ComponentEntity parent;

    @Column(name = "component_code", nullable = false, length = 120)
    private String componentCode;

    @Column(name = "object_node_name", nullable = false, length = 120)
    private String objectNodeName;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(name = "hierarchy_level", nullable = false)
    private int hierarchyLevel;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    @Column(name = "is_assembly", nullable = false)
    private boolean assembly;

    @Column(name = "what_it_does", nullable = false, columnDefinition = "TEXT")
    private String whatItDoes;

    @Column(name = "how_it_works", nullable = false, columnDefinition = "TEXT")
    private String howItWorks;

    @Column(name = "material_info", length = 500)
    private String materialInfo;

    @Column(name = "common_failure_causes", columnDefinition = "TEXT")
    private String commonFailureCauses;

    @Column(name = "failure_symptoms", columnDefinition = "TEXT")
    private String failureSymptoms;

    @Column(name = "maintenance_info", columnDefinition = "TEXT")
    private String maintenanceInfo;

    @Column(name = "info_source_type", nullable = false, length = 64)
    private String infoSourceType = "EDUCATIONAL_GENERIC";

    @Column(name = "explode_offset_x", nullable = false)
    private double explodeOffsetX;

    @Column(name = "explode_offset_y", nullable = false)
    private double explodeOffsetY;

    @Column(name = "explode_offset_z", nullable = false)
    private double explodeOffsetZ;

    @Column(name = "extract_offset_x", nullable = false)
    private double extractOffsetX;

    @Column(name = "extract_offset_y", nullable = false)
    private double extractOffsetY;

    @Column(name = "extract_offset_z", nullable = false)
    private double extractOffsetZ;

    public ComponentEntity() {
    }

    public Long getId() { return id; }
    public ApplianceModel getApplianceModel() { return applianceModel; }
    public void setApplianceModel(ApplianceModel applianceModel) { this.applianceModel = applianceModel; }
    public ComponentEntity getParent() { return parent; }
    public void setParent(ComponentEntity parent) { this.parent = parent; }
    public String getComponentCode() { return componentCode; }
    public void setComponentCode(String componentCode) { this.componentCode = componentCode; }
    public String getObjectNodeName() { return objectNodeName; }
    public void setObjectNodeName(String objectNodeName) { this.objectNodeName = objectNodeName; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getHierarchyLevel() { return hierarchyLevel; }
    public void setHierarchyLevel(int hierarchyLevel) { this.hierarchyLevel = hierarchyLevel; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public boolean isAssembly() { return assembly; }
    public void setAssembly(boolean assembly) { this.assembly = assembly; }
    public String getWhatItDoes() { return whatItDoes; }
    public void setWhatItDoes(String whatItDoes) { this.whatItDoes = whatItDoes; }
    public String getHowItWorks() { return howItWorks; }
    public void setHowItWorks(String howItWorks) { this.howItWorks = howItWorks; }
    public String getMaterialInfo() { return materialInfo; }
    public void setMaterialInfo(String materialInfo) { this.materialInfo = materialInfo; }
    public String getCommonFailureCauses() { return commonFailureCauses; }
    public void setCommonFailureCauses(String commonFailureCauses) { this.commonFailureCauses = commonFailureCauses; }
    public String getFailureSymptoms() { return failureSymptoms; }
    public void setFailureSymptoms(String failureSymptoms) { this.failureSymptoms = failureSymptoms; }
    public String getMaintenanceInfo() { return maintenanceInfo; }
    public void setMaintenanceInfo(String maintenanceInfo) { this.maintenanceInfo = maintenanceInfo; }
    public String getInfoSourceType() { return infoSourceType; }
    public void setInfoSourceType(String infoSourceType) { this.infoSourceType = infoSourceType; }
    public double getExplodeOffsetX() { return explodeOffsetX; }
    public void setExplodeOffsetX(double explodeOffsetX) { this.explodeOffsetX = explodeOffsetX; }
    public double getExplodeOffsetY() { return explodeOffsetY; }
    public void setExplodeOffsetY(double explodeOffsetY) { this.explodeOffsetY = explodeOffsetY; }
    public double getExplodeOffsetZ() { return explodeOffsetZ; }
    public void setExplodeOffsetZ(double explodeOffsetZ) { this.explodeOffsetZ = explodeOffsetZ; }
    public double getExtractOffsetX() { return extractOffsetX; }
    public void setExtractOffsetX(double extractOffsetX) { this.extractOffsetX = extractOffsetX; }
    public double getExtractOffsetY() { return extractOffsetY; }
    public void setExtractOffsetY(double extractOffsetY) { this.extractOffsetY = extractOffsetY; }
    public double getExtractOffsetZ() { return extractOffsetZ; }
    public void setExtractOffsetZ(double extractOffsetZ) { this.extractOffsetZ = extractOffsetZ; }
}
