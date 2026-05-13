package com.alas.backend.dto.request.chapterRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditLegalChapterRequest {
    private Long id;
    private Integer chapterNumber;
    private String title;
    private String summary;
    private Integer orderIndex;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}

