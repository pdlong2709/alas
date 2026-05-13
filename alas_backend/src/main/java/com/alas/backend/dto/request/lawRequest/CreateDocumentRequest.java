package com.alas.backend.dto.request.lawRequest;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.DocumentType;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class CreateDocumentRequest {
    private String documentCode;
    private DocumentType documentType;
    private String title;
    private String issuingBody;
    private LocalDate issueDate;
    private LocalDate effectiveDate;
    private LocalDate expireDate;
    private String gazetteNumber;
    private String sourceUrl;
    private List<ChapterRequest> chapters;
    private List<ArticleRequest> articles;

    @Data
    public static class ChapterRequest {
        private Integer chapterNumber;
        private String title;
        private String summary;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private Integer orderIndex;
        private List<SectionRequest> sections;
    }

    @Data
    public static class SectionRequest {
        private Integer sectionNumber;
        private String title;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private Integer orderIndex;
        private List<ArticleRequest> articles;
    }

    @Data
    public static class ArticleRequest {
        private Integer articleNumber;
        private String title;
        private String content;
        private Integer orderIndex;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private List<ClauseRequest> clauses;
    }

    @Data
    public static class ClauseRequest {
        private String clauseNumber;
        private String content;
        private Integer orderIndex;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
    }
}