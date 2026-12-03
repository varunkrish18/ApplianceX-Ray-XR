package com.appliancexray.repository;

import com.appliancexray.entity.ApplianceModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplianceModelRepository extends JpaRepository<ApplianceModel, Long> {
    Optional<ApplianceModel> findByApplianceIdAndManufacturerNormalizedNameAndNormalizedModelNumber(
            Long applianceId, String normalizedManufacturer, String normalizedModelNumber);

    Optional<ApplianceModel> findFirstByApplianceIdAndGenericModelTrue(Long applianceId);

    List<ApplianceModel> findByApplianceIdOrderByGenericModelDescDisplayNameAsc(Long applianceId);
}
