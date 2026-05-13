package com.alas.backend.dto.response.clauseResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ClauseByArticleResponse {
    private Long id;
    private String clauseNumber;
    private String content;
    private Integer orderIndex;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}
