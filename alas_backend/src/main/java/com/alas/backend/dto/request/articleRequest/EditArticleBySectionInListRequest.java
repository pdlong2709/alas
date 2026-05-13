package com.alas.backend.dto.request.articleRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditArticleBySectionInListRequest {
    private Long id;
    private Long sectionId;
    private Integer articleNumber;
    private String title;
    private String content;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private Integer orderIndex;
}

