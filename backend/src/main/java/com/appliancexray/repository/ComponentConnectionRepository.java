package com.appliancexray.repository;

import com.appliancexray.entity.ComponentConnection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComponentConnectionRepository extends JpaRepository<ComponentConnection, Long> {

    @Query("SELECT cc FROM ComponentConnection cc JOIN FETCH cc.sourceComponent s JOIN FETCH cc.targetComponent t WHERE s.applianceModel.id = :modelId")
    List<ComponentConnection> findAllByModelId(@Param("modelId") Long modelId);
}
