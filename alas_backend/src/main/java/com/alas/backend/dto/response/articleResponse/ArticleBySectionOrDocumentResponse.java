package com.alas.backend.dto.response.articleResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ArticleBySectionOrDocumentResponse {
    private Long id;
    private Integer articleNumber;
    private String title;
    private String content;
    private Integer orderIndex;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}
