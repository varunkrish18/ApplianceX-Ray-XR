package com.appliancexray.repository;

import com.appliancexray.entity.ModelAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ModelAssetRepository extends JpaRepository<ModelAsset, Long> {
    Optional<ModelAsset> findByAssetCode(String assetCode);
}
