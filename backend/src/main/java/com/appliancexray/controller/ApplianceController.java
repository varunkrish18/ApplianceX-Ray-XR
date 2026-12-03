package com.appliancexray.controller;

import com.appliancexray.dto.ApiDtos.*;
import com.appliancexray.service.ApplianceSearchService;
import com.appliancexray.service.ComponentHierarchyService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApplianceController {

    private final ApplianceSearchService searchService;
    private final ComponentHierarchyService hierarchyService;

    public ApplianceController(
            ApplianceSearchService searchService,
            ComponentHierarchyService hierarchyService) {
        this.searchService = searchService;
        this.hierarchyService = hierarchyService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "ApplianceX-Ray XR Backend",
                "javaVersion", System.getProperty("java.version")
        );
    }

    @GetMapping("/appliances")
    public List<ApplianceCategoryDto> listCategories() {
        return searchService.listCategories();
    }

    @GetMapping("/manufacturers")
    public List<String> listManufacturers() {
        return searchService.listKnownManufacturers();
    }

    @PostMapping("/models/search")
    public ModelSearchResponse searchModelPost(@RequestBody ModelSearchRequest request) {
        return searchService.searchModel(request);
    }

    @GetMapping("/models/search")
    public ModelSearchResponse searchModelGet(
            @RequestParam String categorySlug,
            @RequestParam(required = false, defaultValue = "") String manufacturer,
            @RequestParam(required = false, defaultValue = "") String modelNumber) {
        return searchService.searchModel(new ModelSearchRequest(categorySlug, manufacturer, modelNumber));
    }

    @GetMapping("/models/{modelId}/explore")
    public ApplianceExplorationPayload exploreModel(
            @PathVariable Long modelId,
            @RequestParam(required = false) String requestedManufacturer,
            @RequestParam(required = false) String requestedModelNumber) {
        return hierarchyService.getExplorationPayload(modelId, requestedManufacturer, requestedModelNumber);
    }

    @PostMapping("/models/register")
    public ModelSummaryDto registerModel(@RequestBody RegisterModelRequest request) {
        return hierarchyService.registerNewModel(request);
    }
}
