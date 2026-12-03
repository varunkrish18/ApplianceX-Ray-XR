package com.appliancexray.repository;

import com.appliancexray.entity.Manufacturer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ManufacturerRepository extends JpaRepository<Manufacturer, Long> {
    Optional<Manufacturer> findByNormalizedName(String normalizedName);
    List<Manufacturer> findByEducationalProviderFalseOrderByNameAsc();
}
