package com.appliancexray.dto;

import java.util.List;

public class ApiDtos {

    public record ExampleModelHint(
            String manufacturer,
            String modelNumber,
            String label,
            boolean exact3dAvailable
    ) {}

    public record ApplianceCategoryDto(
            Long id,
            String slug,
            String name,
            String shortDescription,
            String iconName,
            boolean generic3dReady,
            Long genericModelId,
            int genericPartCount,
            int genericMaxDepth,
            List<String> suggestedManufacturers,
            List<ExampleModelHint> exampleModels
    ) {}

    public record ModelAssetDto(
            Long id,
            String assetCode,
            String fileName,
            String assetUrl,
            String fileFormat,
            String sourceDescription,
            String detailLevelSummary,
            int maxHierarchyDepth,
            int selectablePartCount,
            String blenderScriptPath
    ) {}

    public record ModelSummaryDto(
            Long id,
            String categorySlug,
            String categoryName,
            String manufacturerName,
            String modelNumber,
            String displayName,
            boolean isGeneric,
            boolean exact3dAvailable,
            String notes,
            ModelAssetDto asset
    ) {}

    public record ModelSearchRequest(
            String categorySlug,
            String manufacturer,
            String modelNumber
    ) {}

    public record ModelSearchResponse(
            String requestedCategorySlug,
            String requestedCategoryName,
            String requestedManufacturer,
            String requestedModelNumber,
            boolean catalogRecordFound,
            boolean exact3dModelAvailable,
            String statusTitle,
            String statusMessage,
            ModelSummaryDto exactModel,
            ModelSummaryDto genericAlternativeModel
    ) {}

    public record ConnectionDto(
            Long connectionId,
            Long connectedComponentId,
            String connectedComponentCode,
            String connectedComponentName,
            String connectedObjectNodeName,
            String connectionType,
            String direction,
            String description
    ) {}

    public record ComponentNodeDto(
            Long id,
            String componentCode,
            String objectNodeName,
            String name,
            Long parentId,
            String parentName,
            List<Long> childIds,
            int hierarchyLevel,
            boolean isAssembly,
            String whatItDoes,
            String howItWorks,
            String materialInfo,
            String commonFailureCauses,
            String failureSymptoms,
            String maintenanceInfo,
            String infoSourceType,
            double[] explodeOffset,
            double[] extractOffset,
            List<ConnectionDto> connections,
            List<ComponentNodeDto> children
    ) {}

    public record DirectConnectionEdgeDto(
            Long id,
            Long sourceComponentId,
            String sourceObjectNodeName,
            Long targetComponentId,
            String targetObjectNodeName,
            String connectionType,
            String description
    ) {}

    public record ApplianceExplorationPayload(
            ModelSummaryDto model,
            String requestedManufacturer,
            String requestedModelNumber,
            String provenanceNotice,
            int totalComponents,
            int maxDepth,
            ComponentNodeDto rootComponent,
            List<DirectConnectionEdgeDto> connectionEdges
    ) {}

    public record RegisterComponentSpec(
            String componentCode,
            String parentComponentCode,
            String objectNodeName,
            String name,
            int hierarchyLevel,
            int displayOrder,
            boolean isAssembly,
            String whatItDoes,
            String howItWorks,
            String materialInfo,
            String commonFailureCauses,
            String failureSymptoms,
            String maintenanceInfo,
            String infoSourceType,
            double[] explodeOffset,
            double[] extractOffset
    ) {}

    public record RegisterModelRequest(
            String categorySlug,
            String manufacturerName,
            String modelNumber,
            String displayName,
            boolean isGeneric,
            boolean exact3dAvailable,
            Integer releaseYear,
            String notes,
            String assetCode,
            String assetFileName,
            String assetUrl,
            String assetSourceDescription,
            String assetDetailSummary,
            int maxHierarchyDepth,
            int selectablePartCount,
            List<RegisterComponentSpec> components
    ) {}
}
