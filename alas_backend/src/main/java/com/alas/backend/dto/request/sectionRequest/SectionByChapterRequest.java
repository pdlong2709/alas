package com.alas.backend.dto.request.sectionRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class SectionByChapterRequest {
    private String documentTitle;
    private Integer chapterNumber;
}
