package com.appliancexray.repository;

import com.appliancexray.entity.Appliance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplianceRepository extends JpaRepository<Appliance, Long> {
    Optional<Appliance> findBySlugIgnoreCase(String slug);
    Optional<Appliance> findByNameIgnoreCase(String name);
    List<Appliance> findAllByOrderByDisplayOrderAsc();
}
