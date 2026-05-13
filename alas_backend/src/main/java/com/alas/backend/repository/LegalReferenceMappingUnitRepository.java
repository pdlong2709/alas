package com.alas.backend.repository;

import com.alas.backend.common.enums.ReferenceSide;
import com.alas.backend.common.enums.ReferenceUnitType;
import com.alas.backend.model.LegalReferenceMapping;
import com.alas.backend.model.LegalReferenceMappingUnit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LegalReferenceMappingUnitRepository
        extends JpaRepository<LegalReferenceMappingUnit, Long> {

    List<LegalReferenceMappingUnit> findByMapping_Id(Long mappingId);

    void deleteByMappingId(Long mappingId);

    List<LegalReferenceMappingUnit> findByUnitTypeAndUnitId(ReferenceUnitType unitType, Long unitId);

    @Query("SELECT MAX(u.groupId) FROM LegalReferenceMappingUnit u WHERE u.mapping.id = :mappingId")
    Integer findMaxGroupIdByMappingId(@Param("mappingId") Long mappingId);

    @Query("SELECT u FROM LegalReferenceMappingUnit u WHERE u.mapping.id = :mappingId ORDER BY u.groupId ASC, u.side ASC, u.orderIndex ASC")
    List<LegalReferenceMappingUnit> findByMappingIdOrderByGroupIdAscSideAscOrderIndexAsc(@Param("mappingId") Long mappingId);

    void deleteByMappingIdAndSide(Long mappingId, ReferenceSide side);

    void deleteByMappingIdAndGroupId(Long mappingId, Integer groupId);

    void deleteByMappingIdAndGroupIdAndSide(Long mappingId, Integer groupId, ReferenceSide side);

    List<LegalReferenceMappingUnit> findByMappingIdAndGroupId(Long mappingId, Integer groupId);
}