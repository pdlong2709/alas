package com.alas.backend.dto.request.clauseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditLegalClauseRequest {
    private Long id;
    private String clauseNumber;
    private String content;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private Integer orderIndex;
}


