package com.alas.backend.dto.request.sectionRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditLegalSectionRequest {
    private Long id;
    private Integer sectionNumber;
    private String title;
    private Integer orderIndex;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}

