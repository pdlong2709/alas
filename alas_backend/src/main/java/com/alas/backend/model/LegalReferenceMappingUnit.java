package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.ReferenceUnitType;
import com.alas.backend.common.enums.ReferenceSide;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(name = "legal_reference_mapping_units", indexes = {
        @Index(name = "idx_mapping_id", columnList = "mapping_id"),
        @Index(name = "idx_unit", columnList = "unit_type,unit_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LegalReferenceMappingUnit extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "mapping_id", nullable = false)
    @ToString.Exclude
    private LegalReferenceMapping mapping;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReferenceSide side;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReferenceUnitType unitType;

    @Column(nullable = false)
    private Long unitId;

    @Column(nullable = false)
    private Integer orderIndex;

    @Column(name = "group_id")
    private Integer groupId;
}