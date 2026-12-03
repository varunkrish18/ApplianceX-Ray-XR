package com.appliancexray.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "component_connections",
    uniqueConstraints = @UniqueConstraint(name = "uk_component_pair_type", columnNames = {"source_component_id", "target_component_id", "connection_type"})
)
public class ComponentConnection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "source_component_id", nullable = false)
    private ComponentEntity sourceComponent;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "target_component_id", nullable = false)
    private ComponentEntity targetComponent;

    @Column(name = "connection_type", nullable = false, length = 80)
    private String connectionType;

    @Column(nullable = false, length = 500)
    private String description;

    public ComponentConnection() {
    }

    public ComponentConnection(ComponentEntity sourceComponent, ComponentEntity targetComponent, String connectionType, String description) {
        this.sourceComponent = sourceComponent;
        this.targetComponent = targetComponent;
        this.connectionType = connectionType;
        this.description = description;
    }

    public Long getId() { return id; }
    public ComponentEntity getSourceComponent() { return sourceComponent; }
    public void setSourceComponent(ComponentEntity sourceComponent) { this.sourceComponent = sourceComponent; }
    public ComponentEntity getTargetComponent() { return targetComponent; }
    public void setTargetComponent(ComponentEntity targetComponent) { this.targetComponent = targetComponent; }
    public String getConnectionType() { return connectionType; }
    public void setConnectionType(String connectionType) { this.connectionType = connectionType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
