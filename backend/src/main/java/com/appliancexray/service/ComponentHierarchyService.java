package com.appliancexray.service;

import com.appliancexray.dto.ApiDtos.*;
import com.appliancexray.entity.*;
import com.appliancexray.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class ComponentHierarchyService {

    private final ApplianceRepository applianceRepository;
    private final ManufacturerRepository manufacturerRepository;
    private final ModelAssetRepository modelAssetRepository;
    private final ApplianceModelRepository modelRepository;
    private final ComponentRepository componentRepository;
    private final ComponentConnectionRepository connectionRepository;

    public ComponentHierarchyService(
            ApplianceRepository applianceRepository,
            ManufacturerRepository manufacturerRepository,
            ModelAssetRepository modelAssetRepository,
            ApplianceModelRepository modelRepository,
            ComponentRepository componentRepository,
            ComponentConnectionRepository connectionRepository) {
        this.applianceRepository = applianceRepository;
        this.manufacturerRepository = manufacturerRepository;
        this.modelAssetRepository = modelAssetRepository;
        this.modelRepository = modelRepository;
        this.componentRepository = componentRepository;
        this.connectionRepository = connectionRepository;
    }

    public static ModelAssetDto toAssetDto(ModelAsset asset) {
        if (asset == null) {
            return null;
        }
        return new ModelAssetDto(
                asset.getId(),
                asset.getAssetCode(),
                asset.getFileName(),
                asset.getAssetUrl(),
                asset.getFileFormat(),
                asset.getSourceDescription(),
                asset.getDetailLevelSummary(),
                asset.getMaxHierarchyDepth(),
                asset.getSelectablePartCount(),
                asset.getBlenderScriptPath()
        );
    }

    public static ModelSummaryDto toModelSummaryDto(ApplianceModel model) {
        if (model == null) {
            return null;
        }
        return new ModelSummaryDto(
                model.getId(),
                model.getAppliance().getSlug(),
                model.getAppliance().getName(),
                model.getManufacturer().getName(),
                model.getModelNumber(),
                model.getDisplayName(),
                model.isGenericModel(),
                model.isExact3dAvailable(),
                model.getNotes(),
                toAssetDto(model.getModelAsset())
        );
    }

    @Transactional(readOnly = true)
    public ApplianceExplorationPayload getExplorationPayload(
            Long modelId, String requestedManufacturer, String requestedModelNumber) {

        ApplianceModel model = modelRepository.findById(modelId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Model ID not found: " + modelId));

        if (model.getModelAsset() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "Exact 3D model unavailable for " + model.getDisplayName() + ". Please load its generic educational alternative.");
        }

        List<ComponentEntity> allComponents = componentRepository.findAllByModelIdOrdered(modelId);
        if (allComponents.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No component hierarchy found for model ID " + modelId);
        }

        List<ComponentConnection> allConnections = connectionRepository.findAllByModelId(modelId);

        // Build bidirectional connection list per component
        Map<Long, List<ConnectionDto>> connectionsByComp = new HashMap<>();
        List<DirectConnectionEdgeDto> edges = new ArrayList<>();

        for (ComponentConnection cc : allConnections) {
            ComponentEntity src = cc.getSourceComponent();
            ComponentEntity tgt = cc.getTargetComponent();

            edges.add(new DirectConnectionEdgeDto(
                    cc.getId(),
                    src.getId(),
                    src.getObjectNodeName(),
                    tgt.getId(),
                    tgt.getObjectNodeName(),
                    cc.getConnectionType(),
                    cc.getDescription()
            ));

            connectionsByComp.computeIfAbsent(src.getId(), k -> new ArrayList<>())
                    .add(new ConnectionDto(
                            cc.getId(),
                            tgt.getId(),
                            tgt.getComponentCode(),
                            tgt.getName(),
                            tgt.getObjectNodeName(),
                            cc.getConnectionType(),
                            "OUTGOING",
                            cc.getDescription()
                    ));

            connectionsByComp.computeIfAbsent(tgt.getId(), k -> new ArrayList<>())
                    .add(new ConnectionDto(
                            cc.getId(),
                            src.getId(),
                            src.getComponentCode(),
                            src.getName(),
                            src.getObjectNodeName(),
                            cc.getConnectionType(),
                            "INCOMING",
                            cc.getDescription()
                    ));
        }

        // Group children by parent ID
        Map<Long, List<ComponentEntity>> childrenMap = new LinkedHashMap<>();
        List<ComponentEntity> roots = new ArrayList<>();
        int maxDepth = 0;

        for (ComponentEntity comp : allComponents) {
            maxDepth = Math.max(maxDepth, comp.getHierarchyLevel());
            if (comp.getParent() == null) {
                roots.add(comp);
            } else {
                childrenMap.computeIfAbsent(comp.getParent().getId(), k -> new ArrayList<>()).add(comp);
            }
        }

        ComponentEntity primaryRoot = roots.get(0);
        ComponentNodeDto rootTree = buildNodeRecursive(primaryRoot, childrenMap, connectionsByComp);

        String provenanceNotice;
        if (model.isGenericModel()) {
            String userContext = (requestedManufacturer != null && !requestedManufacturer.isBlank())
                    ? " (loaded as educational alternative after searching \""
                    + (requestedManufacturer.trim() + " " + (requestedModelNumber == null ? "" : requestedModelNumber.trim())).trim() + "\")"
                    : "";
            provenanceNotice = "GENERIC EDUCATIONAL 3D MODEL" + userContext
                    + " — Represents typical " + model.getAppliance().getName().toLowerCase()
                    + " engineering architecture. Component layouts, materials, and maintenance notes are educational and not manufacturer-specific factory CAD.";
        } else {
            provenanceNotice = "VERIFIED EXACT 3D MODEL — " + model.getManufacturer().getName() + " " + model.getModelNumber();
        }

        return new ApplianceExplorationPayload(
                toModelSummaryDto(model),
                requestedManufacturer,
                requestedModelNumber,
                provenanceNotice,
                allComponents.size(),
                maxDepth,
                rootTree,
                edges
        );
    }

    private ComponentNodeDto buildNodeRecursive(
            ComponentEntity entity,
            Map<Long, List<ComponentEntity>> childrenMap,
            Map<Long, List<ConnectionDto>> connectionsByComp) {

        List<ComponentEntity> childEntities = childrenMap.getOrDefault(entity.getId(), List.of());
        List<Long> childIds = childEntities.stream().map(ComponentEntity::getId).toList();
        List<ComponentNodeDto> childDtos = childEntities.stream()
                .map(child -> buildNodeRecursive(child, childrenMap, connectionsByComp))
                .toList();

        return new ComponentNodeDto(
                entity.getId(),
                entity.getComponentCode(),
                entity.getObjectNodeName(),
                entity.getName(),
                entity.getParent() != null ? entity.getParent().getId() : null,
                entity.getParent() != null ? entity.getParent().getName() : null,
                childIds,
                entity.getHierarchyLevel(),
                entity.isAssembly() || !childDtos.isEmpty(),
                entity.getWhatItDoes(),
                entity.getHowItWorks(),
                entity.getMaterialInfo(),
                entity.getCommonFailureCauses(),
                entity.getFailureSymptoms(),
                entity.getMaintenanceInfo(),
                entity.getInfoSourceType(),
                new double[]{entity.getExplodeOffsetX(), entity.getExplodeOffsetY(), entity.getExplodeOffsetZ()},
                new double[]{entity.getExtractOffsetX(), entity.getExtractOffsetY(), entity.getExtractOffsetZ()},
                connectionsByComp.getOrDefault(entity.getId(), List.of()),
                childDtos
        );
    }

    @Transactional
    public ModelSummaryDto registerNewModel(RegisterModelRequest req) {
        Appliance appliance = applianceRepository.findBySlugIgnoreCase(req.categorySlug())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown category slug: " + req.categorySlug()));

        String normMfg = Manufacturer.normalize(req.manufacturerName());
        Manufacturer manufacturer = manufacturerRepository.findByNormalizedName(normMfg)
                .orElseGet(() -> manufacturerRepository.save(new Manufacturer(req.manufacturerName().trim(), null, req.isGeneric())));

        ModelAsset asset = null;
        if (req.assetCode() != null && !req.assetCode().isBlank()) {
            asset = modelAssetRepository.findByAssetCode(req.assetCode())
                    .orElseGet(() -> modelAssetRepository.save(new ModelAsset(
                            req.assetCode(),
                            req.assetFileName(),
                            req.assetUrl(),
                            req.assetSourceDescription(),
                            req.assetDetailSummary(),
                            req.maxHierarchyDepth(),
                            req.selectablePartCount(),
                            null
                    )));
        }

        ApplianceModel fallback = modelRepository.findFirstByApplianceIdAndGenericModelTrue(appliance.getId()).orElse(null);

        ApplianceModel model = new ApplianceModel();
        model.setAppliance(appliance);
        model.setManufacturer(manufacturer);
        model.setModelNumber(req.modelNumber());
        model.setDisplayName(req.displayName());
        model.setGenericModel(req.isGeneric());
        model.setExact3dAvailable(req.exact3dAvailable() && asset != null);
        model.setModelAsset(asset);
        model.setFallbackGenericModel(req.isGeneric() ? null : fallback);
        model.setReleaseYear(req.releaseYear());
        model.setNotes(req.notes());
        model = modelRepository.save(model);

        if (req.components() != null && !req.components().isEmpty()) {
            Map<String, ComponentEntity> savedByCode = new HashMap<>();
            for (RegisterComponentSpec spec : req.components()) {
                ComponentEntity comp = new ComponentEntity();
                comp.setApplianceModel(model);
                if (spec.parentComponentCode() != null && !spec.parentComponentCode().isBlank()) {
                    comp.setParent(savedByCode.get(spec.parentComponentCode()));
                }
                comp.setComponentCode(spec.componentCode());
                comp.setObjectNodeName(spec.objectNodeName());
                comp.setName(spec.name());
                comp.setHierarchyLevel(spec.hierarchyLevel());
                comp.setDisplayOrder(spec.displayOrder());
                comp.setAssembly(spec.isAssembly());
                comp.setWhatItDoes(spec.whatItDoes());
                comp.setHowItWorks(spec.howItWorks());
                comp.setMaterialInfo(spec.materialInfo());
                comp.setCommonFailureCauses(spec.commonFailureCauses());
                comp.setFailureSymptoms(spec.failureSymptoms());
                comp.setMaintenanceInfo(spec.maintenanceInfo());
                comp.setInfoSourceType(spec.infoSourceType() != null ? spec.infoSourceType() : "MANUFACTURER_VERIFIED");
                if (spec.explodeOffset() != null && spec.explodeOffset().length == 3) {
                    comp.setExplodeOffsetX(spec.explodeOffset()[0]);
                    comp.setExplodeOffsetY(spec.explodeOffset()[1]);
                    comp.setExplodeOffsetZ(spec.explodeOffset()[2]);
                }
                if (spec.extractOffset() != null && spec.extractOffset().length == 3) {
                    comp.setExtractOffsetX(spec.extractOffset()[0]);
                    comp.setExtractOffsetY(spec.extractOffset()[1]);
                    comp.setExtractOffsetZ(spec.extractOffset()[2]);
                }
                comp = componentRepository.save(comp);
                savedByCode.put(comp.getComponentCode(), comp);
            }
        }

        return toModelSummaryDto(model);
    }
}
