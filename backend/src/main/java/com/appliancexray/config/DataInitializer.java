package com.appliancexray.config;

import com.appliancexray.entity.*;
import com.appliancexray.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final ApplianceRepository applianceRepository;
    private final ManufacturerRepository manufacturerRepository;
    private final ModelAssetRepository modelAssetRepository;
    private final ApplianceModelRepository modelRepository;
    private final ComponentRepository componentRepository;
    private final ComponentConnectionRepository connectionRepository;

    public DataInitializer(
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

    @Override
    @Transactional
    public void run(String... args) {
        // Seed categories & manufacturers idempotently
        Appliance washingMachine = ensureCategory(
                "washing-machine",
                "Washing Machine",
                "Explore front-load drum mechanics, direct-drive brushless motors, rotor/stator sub-assemblies, bearings, drain pumps, and inverter electronics.",
                "washer", 1);

        Appliance refrigerator = ensureCategory(
                "refrigerator",
                "Refrigerator",
                "Inspect vapor-compression cooling loops, hermetic reciprocating compressors, evaporator coils, condenser fans, and defrost control systems.",
                "fridge", 2);

        Appliance television = ensureCategory(
                "television",
                "Television",
                "Disassemble layered flat-panel displays from LCD/OLED optical stack and LED backlight array down to T-Con, SoC mainboard, and power supply.",
                "tv", 3);

        Appliance airConditioner = ensureCategory(
                "air-conditioner",
                "Air Conditioner",
                "Examine split-system indoor/core heat-exchange architecture, cross-flow tangential blower, BLDC fan motor, multi-row evaporator fins, and inverter PCB.",
                "ac", 4);

        Manufacturer eduLab = ensureManufacturer("ApplianceX-Ray Educational", "Global", true);
        Manufacturer samsung = ensureManufacturer("Samsung", "South Korea", false);
        Manufacturer lg = ensureManufacturer("LG", "South Korea", false);
        Manufacturer bosch = ensureManufacturer("Bosch", "Germany", false);
        Manufacturer whirlpool = ensureManufacturer("Whirlpool", "United States", false);
        Manufacturer sony = ensureManufacturer("Sony", "Japan", false);
        Manufacturer daikin = ensureManufacturer("Daikin", "Japan", false);
        Manufacturer ifb = ensureManufacturer("IFB", "India", false);
        Manufacturer siemens = ensureManufacturer("Siemens", "Germany", false);
        Manufacturer electrolux = ensureManufacturer("Electrolux", "Sweden", false);
        Manufacturer haier = ensureManufacturer("Haier", "China", false);
        Manufacturer beko = ensureManufacturer("Beko", "Turkey", false);
        Manufacturer miele = ensureManufacturer("Miele", "Germany", false);
        Manufacturer ge = ensureManufacturer("GE Appliances", "United States", false);
        Manufacturer frigidaire = ensureManufacturer("Frigidaire", "United States", false);
        Manufacturer liebherr = ensureManufacturer("Liebherr", "Germany", false);
        Manufacturer panasonic = ensureManufacturer("Panasonic", "Japan", false);
        Manufacturer tcl = ensureManufacturer("TCL", "China", false);
        Manufacturer hisense = ensureManufacturer("Hisense", "China", false);
        Manufacturer philips = ensureManufacturer("Philips", "Netherlands", false);
        Manufacturer xiaomi = ensureManufacturer("Xiaomi", "China", false);
        Manufacturer vizio = ensureManufacturer("Vizio", "United States", false);
        Manufacturer sharp = ensureManufacturer("Sharp", "Japan", false);
        Manufacturer mitsubishi = ensureManufacturer("Mitsubishi Electric", "Japan", false);
        Manufacturer carrier = ensureManufacturer("Carrier", "United States", false);
        Manufacturer voltas = ensureManufacturer("Voltas", "India", false);
        Manufacturer hitachi = ensureManufacturer("Hitachi", "Japan", false);
        Manufacturer bluestar = ensureManufacturer("Blue Star", "India", false);
        Manufacturer fujitsu = ensureManufacturer("Fujitsu", "Japan", false);

        SeedHelper helper = new SeedHelper(componentRepository, connectionRepository);

        // 1. Seed Generic Educational Washing Machine + Hierarchy if not already seeded
        ModelAsset wmAsset = ensureAsset(
                "ASSET_WM_EDU_V1",
                "washing_machine_edu_v1.glb",
                "/models/washing_machine_edu_v1.glb",
                "Procedurally engineered multi-node glTF 2.0 (.glb) educational assembly generated by blender-pipeline/generate_glb_assets.py (with companion Blender 4.x bpy script blender_export_washing_machine.py).",
                "Supports 4 hierarchy levels (Root -> 5 Major Assemblies -> 15 Sub-assemblies -> 19 Deep Internal Parts = 40 selectable nodes), including full Direct-Drive Motor disassembly into Rotor (Shaft, Magnets, Cup), Stator (Copper Windings, Core, Hall Sensor), and Bearings (Outer Race, Balls, Inner Race).",
                3,
                40,
                "blender-pipeline/blender_export_washing_machine.py"
        );

        ApplianceModel wmGeneric = ensureGenericModel(
                washingMachine,
                eduLab,
                "EDU-WM-DD31",
                "Generic Educational Front-Load Washing Machine (Direct-Drive)",
                wmAsset,
                "Educational reference architecture representing a typical modern direct-drive front-load washing machine. Not a manufacturer-specific CAD replica."
        );

        if (componentRepository.findAllByModelIdOrdered(wmGeneric.getId()).isEmpty()) {
            log.info("Seeding 31-node Washing Machine component hierarchy...");
            WashingMachineSeed.seedHierarchy(helper, wmGeneric);
        }

        // 10 Known Catalog Washing Machine Models (honestly marked exact3dAvailable = false!)
        ensureCatalogReferenceModel(washingMachine, samsung, "WW80T504DAN",
                "Samsung 8kg EcoBubble Front-Load Washer", wmGeneric, 2023);
        ensureCatalogReferenceModel(washingMachine, lg, "FHM1408BDL",
                "LG 8kg Inverter Direct-Drive Front-Load Washer", wmGeneric, 2023);
        ensureCatalogReferenceModel(washingMachine, bosch, "WGA142X0IN",
                "Bosch Serie 4 Front-Load Washing Machine", wmGeneric, 2022);
        ensureCatalogReferenceModel(washingMachine, whirlpool, "XW8014B",
                "Whirlpool 8kg FreshCare+ Front-Load Washer", wmGeneric, 2023);
        ensureCatalogReferenceModel(washingMachine, ifb, "SENATOR-MXS8014",
                "IFB Senator 8kg Steam Front-Load Washer", wmGeneric, 2023);
        ensureCatalogReferenceModel(washingMachine, siemens, "WM14UR50IN",
                "Siemens iQ500 8kg Front-Load Washer", wmGeneric, 2022);
        ensureCatalogReferenceModel(washingMachine, electrolux, "EWF8024P5WB",
                "Electrolux UltimateCare 500 8kg Washer", wmGeneric, 2023);
        ensureCatalogReferenceModel(washingMachine, haier, "HW80-IM12929",
                "Haier Direct-Motion Inverter 8kg Washer", wmGeneric, 2024);
        ensureCatalogReferenceModel(washingMachine, beko, "WTV8736XS",
                "Beko ProSmart Inverter 8kg Front-Load Washer", wmGeneric, 2023);
        ensureCatalogReferenceModel(washingMachine, miele, "WWD120",
                "Miele W1 Honeycomb Drum 8kg Washer", wmGeneric, 2024);

        // Seed additional appliance hierarchies (Refrigerator, Television, Air Conditioner - 10 models each)
        AdditionalAppliancesSeed.seedIfReady(
                refrigerator, television, airConditioner,
                eduLab, samsung, lg, bosch, whirlpool, sony, daikin,
                electrolux, haier, ge, frigidaire, liebherr, panasonic,
                tcl, hisense, philips, xiaomi, vizio, sharp,
                mitsubishi, carrier, voltas, hitachi, bluestar, fujitsu,
                this, helper, componentRepository
        );

        log.info("ApplianceX-Ray XR database initialization verified.");
    }

    Appliance ensureCategory(String slug, String name, String desc, String icon, int order) {
        return applianceRepository.findBySlugIgnoreCase(slug).orElseGet(() ->
                applianceRepository.save(new Appliance(slug, name, desc, icon, order)));
    }

    Manufacturer ensureManufacturer(String name, String country, boolean edu) {
        return manufacturerRepository.findByNormalizedName(Manufacturer.normalize(name)).orElseGet(() ->
                manufacturerRepository.save(new Manufacturer(name, country, edu)));
    }

    ModelAsset ensureAsset(String code, String fileName, String url, String sourceDesc, String detailSummary,
                           int maxDepth, int partCount, String blenderScript) {
        return modelAssetRepository.findByAssetCode(code).map(existing -> {
            existing.setFileName(fileName);
            existing.setAssetUrl(url);
            existing.setSourceDescription(sourceDesc);
            existing.setDetailLevelSummary(detailSummary);
            existing.setMaxHierarchyDepth(maxDepth);
            existing.setSelectablePartCount(partCount);
            existing.setBlenderScriptPath(blenderScript);
            return modelAssetRepository.save(existing);
        }).orElseGet(() -> modelAssetRepository.save(
                new ModelAsset(code, fileName, url, sourceDesc, detailSummary, maxDepth, partCount, blenderScript)));
    }

    ApplianceModel ensureGenericModel(Appliance category, Manufacturer eduLab, String modelNum,
                                      String displayName, ModelAsset asset, String notes) {
        return modelRepository.findByApplianceIdAndManufacturerNormalizedNameAndNormalizedModelNumber(
                category.getId(), eduLab.getNormalizedName(), ApplianceModel.normalizeModel(modelNum))
                .map(existing -> {
                    existing.setModelAsset(asset);
                    existing.setDisplayName(displayName);
                    existing.setNotes(notes);
                    return modelRepository.save(existing);
                })
                .orElseGet(() -> {
                    ApplianceModel m = new ApplianceModel();
                    m.setAppliance(category);
                    m.setManufacturer(eduLab);
                    m.setModelNumber(modelNum);
                    m.setDisplayName(displayName);
                    m.setGenericModel(true);
                    m.setExact3dAvailable(false);
                    m.setModelAsset(asset);
                    m.setNotes(notes);
                    return modelRepository.save(m);
                });
    }

    void ensureCatalogReferenceModel(Appliance category, Manufacturer mfg, String modelNum,
                                     String displayName, ApplianceModel fallbackGeneric, Integer year) {
        modelRepository.findByApplianceIdAndManufacturerNormalizedNameAndNormalizedModelNumber(
                category.getId(), mfg.getNormalizedName(), ApplianceModel.normalizeModel(modelNum))
                .map(existing -> {
                    existing.setFallbackGenericModel(fallbackGeneric);
                    return modelRepository.save(existing);
                })
                .orElseGet(() -> {
                    ApplianceModel m = new ApplianceModel();
                    m.setAppliance(category);
                    m.setManufacturer(mfg);
                    m.setModelNumber(modelNum);
                    m.setDisplayName(displayName);
                    m.setGenericModel(false);
                    m.setExact3dAvailable(false); // Never pretend generic CAD is exact manufacturer CAD!
                    m.setModelAsset(null);
                    m.setFallbackGenericModel(fallbackGeneric);
                    m.setReleaseYear(year);
                    m.setNotes("Catalog reference record only. Proprietary manufacturer 3D CAD is not bundled.");
                    return modelRepository.save(m);
                });
    }
}
