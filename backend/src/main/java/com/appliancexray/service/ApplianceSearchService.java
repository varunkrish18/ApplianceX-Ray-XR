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
public class ApplianceSearchService {

    private final ApplianceRepository applianceRepository;
    private final ManufacturerRepository manufacturerRepository;
    private final ApplianceModelRepository modelRepository;

    public ApplianceSearchService(
            ApplianceRepository applianceRepository,
            ManufacturerRepository manufacturerRepository,
            ApplianceModelRepository modelRepository) {
        this.applianceRepository = applianceRepository;
        this.manufacturerRepository = manufacturerRepository;
        this.modelRepository = modelRepository;
    }

    @Transactional(readOnly = true)
    public List<ApplianceCategoryDto> listCategories() {
        List<Appliance> categories = applianceRepository.findAllByOrderByDisplayOrderAsc();
        List<ApplianceCategoryDto> result = new ArrayList<>();

        for (Appliance category : categories) {
            List<ApplianceModel> models = modelRepository.findByApplianceIdOrderByGenericModelDescDisplayNameAsc(category.getId());
            ApplianceModel genericModel = models.stream()
                    .filter(m -> m.isGenericModel() && m.getModelAsset() != null)
                    .findFirst()
                    .orElse(null);

            Set<String> manufacturers = new LinkedHashSet<>();
            List<ExampleModelHint> examples = new ArrayList<>();

            for (ApplianceModel m : models) {
                if (!m.isGenericModel()) {
                    manufacturers.add(m.getManufacturer().getName());
                    examples.add(new ExampleModelHint(
                            m.getManufacturer().getName(),
                            m.getModelNumber(),
                            m.getDisplayName(),
                            m.isExact3dAvailable() && m.getModelAsset() != null
                    ));
                }
            }

            result.add(new ApplianceCategoryDto(
                    category.getId(),
                    category.getSlug(),
                    category.getName(),
                    category.getShortDescription(),
                    category.getIconName(),
                    genericModel != null,
                    genericModel != null ? genericModel.getId() : null,
                    genericModel != null && genericModel.getModelAsset() != null
                            ? genericModel.getModelAsset().getSelectablePartCount() : 0,
                    genericModel != null && genericModel.getModelAsset() != null
                            ? genericModel.getModelAsset().getMaxHierarchyDepth() : 0,
                    new ArrayList<>(manufacturers),
                    examples
            ));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public ModelSearchResponse searchModel(ModelSearchRequest request) {
        if (request == null || request.categorySlug() == null || request.categorySlug().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appliance category is required.");
        }

        Appliance appliance = applianceRepository.findBySlugIgnoreCase(request.categorySlug().trim())
                .or(() -> applianceRepository.findByNameIgnoreCase(request.categorySlug().trim()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Unsupported appliance category: " + request.categorySlug()));

        String rawManufacturer = request.manufacturer() == null ? "" : request.manufacturer().trim();
        String rawModel = request.modelNumber() == null ? "" : request.modelNumber().trim();

        String normMfg = Manufacturer.normalize(rawManufacturer);
        String normModel = ApplianceModel.normalizeModel(rawModel);

        Optional<ApplianceModel> genericOpt = modelRepository.findFirstByApplianceIdAndGenericModelTrue(appliance.getId());
        ModelSummaryDto genericDto = genericOpt.map(ComponentHierarchyService::toModelSummaryDto).orElse(null);

        Optional<ApplianceModel> catalogMatch = Optional.empty();
        if (!normMfg.isEmpty() && !normModel.isEmpty()) {
            catalogMatch = modelRepository.findByApplianceIdAndManufacturerNormalizedNameAndNormalizedModelNumber(
                    appliance.getId(), normMfg, normModel);
        }

        if (catalogMatch.isPresent()) {
            ApplianceModel matched = catalogMatch.get();
            boolean hasExact3d = !matched.isGenericModel()
                    && matched.isExact3dAvailable()
                    && matched.getModelAsset() != null;

            if (hasExact3d) {
                return new ModelSearchResponse(
                        appliance.getSlug(),
                        appliance.getName(),
                        matched.getManufacturer().getName(),
                        matched.getModelNumber(),
                        true,
                        true,
                        "Exact 3D model available",
                        "Verified manufacturer-specific 3D assembly found for "
                                + matched.getManufacturer().getName() + " " + matched.getModelNumber() + ".",
                        ComponentHierarchyService.toModelSummaryDto(matched),
                        genericDto
                );
            }

            // Catalog record exists, but exact factory 3D CAD is NOT available -> NEVER fake it!
            return new ModelSearchResponse(
                    appliance.getSlug(),
                    appliance.getName(),
                    matched.getManufacturer().getName(),
                    matched.getModelNumber(),
                    true,
                    false,
                    "Exact 3D model unavailable",
                    "We recognized " + matched.getManufacturer().getName() + " " + matched.getModelNumber()
                            + " (" + matched.getDisplayName() + "), business/factory CAD geometry for this exact model number is not installed. "
                            + "You can explore our clearly labelled Generic Educational " + appliance.getName()
                            + " 3D assembly to study typical internal architecture and recursive disassembly.",
                    null,
                    genericDto
            );
        }

        // Arbitrary manufacturer + model entered by user
        String targetLabel = (rawManufacturer + " " + rawModel).trim();
        if (targetLabel.isEmpty()) {
            targetLabel = "the requested " + appliance.getName() + " model";
        }

        return new ModelSearchResponse(
                appliance.getSlug(),
                appliance.getName(),
                rawManufacturer,
                rawModel,
                false,
                false,
                "Exact 3D model unavailable",
                "No exact manufacturer 3D CAD asset is available for \"" + targetLabel + "\". "
                        + "ApplianceX-Ray XR never substitutes generic geometry under a brand model name. "
                        + "You may launch the clearly labelled Generic Educational " + appliance.getName()
                        + " 3D model below for interactive multi-level disassembly.",
                null,
                genericDto
        );
    }

    @Transactional(readOnly = true)
    public List<String> listKnownManufacturers() {
        return manufacturerRepository.findByEducationalProviderFalseOrderByNameAsc()
                .stream()
                .map(Manufacturer::getName)
                .toList();
    }
}
