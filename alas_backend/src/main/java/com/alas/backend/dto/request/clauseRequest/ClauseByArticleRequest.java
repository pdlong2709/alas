package com.alas.backend.dto.request.clauseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ClauseByArticleRequest {
    private String documentTitle;
    private Integer chapterNumber;
    private Integer sectionNumber;
    private Integer articleNumber;
}
