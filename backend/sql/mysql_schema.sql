-- ============================================================================
-- ApplianceX-Ray XR - MySQL 8 Database Schema
-- Supports recursive component hierarchies, 3D model assets, and connections
-- ============================================================================

CREATE DATABASE IF NOT EXISTS appliance_xray_xr
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE appliance_xray_xr;

-- 1. Appliance Categories (Washing Machine, Refrigerator, Television, Air Conditioner)
CREATE TABLE IF NOT EXISTS appliances (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    short_description VARCHAR(500) NOT NULL,
    icon_name VARCHAR(64) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Manufacturers (Samsung, LG, Bosch, Whirlpool, Sony, Daikin, Generic Educational, etc.)
CREATE TABLE IF NOT EXISTS manufacturers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    normalized_name VARCHAR(120) NOT NULL UNIQUE,
    country VARCHAR(80),
    is_educational_provider BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. 3D Model Assets (Metadata & storage path only; binary GLB files live in asset storage)
CREATE TABLE IF NOT EXISTS model_assets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    asset_code VARCHAR(100) NOT NULL UNIQUE,
    file_name VARCHAR(255) NOT NULL,
    asset_url VARCHAR(500) NOT NULL,
    file_format VARCHAR(32) NOT NULL DEFAULT 'GLB',
    source_description VARCHAR(1000) NOT NULL,
    detail_level_summary VARCHAR(1000) NOT NULL,
    max_hierarchy_depth INT NOT NULL DEFAULT 3,
    selectable_part_count INT NOT NULL DEFAULT 1,
    file_size_bytes BIGINT,
    blender_script_path VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Appliance Models (Exact manufacturer models & Generic Educational reference models)
CREATE TABLE IF NOT EXISTS appliance_models (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appliance_id BIGINT NOT NULL,
    manufacturer_id BIGINT NOT NULL,
    model_number VARCHAR(120) NOT NULL,
    normalized_model_number VARCHAR(120) NOT NULL,
    display_name VARCHAR(200) NOT NULL,
    is_generic BOOLEAN NOT NULL DEFAULT FALSE,
    exact_3d_available BOOLEAN NOT NULL DEFAULT FALSE,
    model_asset_id BIGINT NULL,
    fallback_generic_model_id BIGINT NULL,
    release_year INT NULL,
    notes VARCHAR(1000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_am_appliance FOREIGN KEY (appliance_id) REFERENCES appliances(id),
    CONSTRAINT fk_am_manufacturer FOREIGN KEY (manufacturer_id) REFERENCES manufacturers(id),
    CONSTRAINT fk_am_asset FOREIGN KEY (model_asset_id) REFERENCES model_assets(id),
    CONSTRAINT fk_am_fallback FOREIGN KEY (fallback_generic_model_id) REFERENCES appliance_models(id),
    UNIQUE KEY uk_manufacturer_model (manufacturer_id, normalized_model_number),
    INDEX idx_am_category_generic (appliance_id, is_generic),
    INDEX idx_am_normalized_model (normalized_model_number)
) ENGINE=InnoDB;

-- 5. Components (Recursive self-referencing parent-child hierarchy mapped to 3D GLB nodes)
CREATE TABLE IF NOT EXISTS components (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appliance_model_id BIGINT NOT NULL,
    parent_id BIGINT NULL,
    component_code VARCHAR(120) NOT NULL,
    object_node_name VARCHAR(120) NOT NULL,
    name VARCHAR(180) NOT NULL,
    hierarchy_level INT NOT NULL DEFAULT 0,
    display_order INT NOT NULL DEFAULT 0,
    is_assembly BOOLEAN NOT NULL DEFAULT FALSE,
    what_it_does TEXT NOT NULL,
    how_it_works TEXT NOT NULL,
    material_info VARCHAR(500),
    common_failure_causes TEXT,
    failure_symptoms TEXT,
    maintenance_info TEXT,
    info_source_type VARCHAR(64) NOT NULL DEFAULT 'EDUCATIONAL_GENERIC',
    explode_offset_x DOUBLE NOT NULL DEFAULT 0.0,
    explode_offset_y DOUBLE NOT NULL DEFAULT 0.0,
    explode_offset_z DOUBLE NOT NULL DEFAULT 0.0,
    extract_offset_x DOUBLE NOT NULL DEFAULT 0.0,
    extract_offset_y DOUBLE NOT NULL DEFAULT 0.0,
    extract_offset_z DOUBLE NOT NULL DEFAULT 0.0,
    CONSTRAINT fk_comp_model FOREIGN KEY (appliance_model_id) REFERENCES appliance_models(id) ON DELETE CASCADE,
    CONSTRAINT fk_comp_parent FOREIGN KEY (parent_id) REFERENCES components(id) ON DELETE CASCADE,
    UNIQUE KEY uk_model_component_code (appliance_model_id, component_code),
    INDEX idx_comp_model_parent (appliance_model_id, parent_id)
) ENGINE=InnoDB;

-- 6. Component Connections (Mechanical, electrical, fluid, thermal, or signal links)
CREATE TABLE IF NOT EXISTS component_connections (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    source_component_id BIGINT NOT NULL,
    target_component_id BIGINT NOT NULL,
    connection_type VARCHAR(80) NOT NULL,
    description VARCHAR(500) NOT NULL,
    CONSTRAINT fk_conn_source FOREIGN KEY (source_component_id) REFERENCES components(id) ON DELETE CASCADE,
    CONSTRAINT fk_conn_target FOREIGN KEY (target_component_id) REFERENCES components(id) ON DELETE CASCADE,
    UNIQUE KEY uk_component_pair_type (source_component_id, target_component_id, connection_type)
) ENGINE=InnoDB;
