package com.appliancexray.repository;

import com.appliancexray.entity.ComponentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComponentRepository extends JpaRepository<ComponentEntity, Long> {

    @Query("SELECT c FROM ComponentEntity c LEFT JOIN FETCH c.parent WHERE c.applianceModel.id = :modelId ORDER BY c.hierarchyLevel ASC, c.displayOrder ASC")
    List<ComponentEntity> findAllByModelIdOrdered(@Param("modelId") Long modelId);
}
