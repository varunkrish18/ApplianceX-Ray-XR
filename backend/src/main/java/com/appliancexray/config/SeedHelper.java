package com.appliancexray.config;

import com.appliancexray.entity.ApplianceModel;
import com.appliancexray.entity.ComponentConnection;
import com.appliancexray.entity.ComponentEntity;
import com.appliancexray.repository.ComponentConnectionRepository;
import com.appliancexray.repository.ComponentRepository;

public class SeedHelper {

    private final ComponentRepository componentRepository;
    private final ComponentConnectionRepository connectionRepository;

    public SeedHelper(ComponentRepository componentRepository, ComponentConnectionRepository connectionRepository) {
        this.componentRepository = componentRepository;
        this.connectionRepository = connectionRepository;
    }

    public ComponentEntity createComponent(
            ApplianceModel model,
            ComponentEntity parent,
            String code,
            String nodeName,
            String name,
            int level,
            int order,
            boolean isAssembly,
            String whatItDoes,
            String howItWorks,
            String materialInfo,
            String failureCauses,
            String failureSymptoms,
            String maintenanceInfo,
            double[] explodeOffset,
            double[] extractOffset) {

        ComponentEntity c = new ComponentEntity();
        c.setApplianceModel(model);
        c.setParent(parent);
        c.setComponentCode(code);
        c.setObjectNodeName(nodeName);
        c.setName(name);
        c.setHierarchyLevel(level);
        c.setDisplayOrder(order);
        c.setAssembly(isAssembly);
        c.setWhatItDoes(whatItDoes);
        c.setHowItWorks(howItWorks);
        c.setMaterialInfo(materialInfo);
        c.setCommonFailureCauses(failureCauses);
        c.setFailureSymptoms(failureSymptoms);
        c.setMaintenanceInfo(maintenanceInfo);
        c.setInfoSourceType("EDUCATIONAL_GENERIC");

        if (explodeOffset != null && explodeOffset.length == 3) {
            c.setExplodeOffsetX(explodeOffset[0]);
            c.setExplodeOffsetY(explodeOffset[1]);
            c.setExplodeOffsetZ(explodeOffset[2]);
        }
        if (extractOffset != null && extractOffset.length == 3) {
            c.setExtractOffsetX(extractOffset[0]);
            c.setExtractOffsetY(extractOffset[1]);
            c.setExtractOffsetZ(extractOffset[2]);
        }
        return componentRepository.save(c);
    }

    public void connect(ComponentEntity source, ComponentEntity target, String type, String description) {
        connectionRepository.save(new ComponentConnection(source, target, type, description));
    }
}
