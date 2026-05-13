package com.alas.backend.dto.response.lawResponse;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.DocumentType;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LawByStatusResponse {

    private String status;
    private List<DocumentInfo> documents;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DocumentInfo {
        private long id;
        private String documentCode;
        private DocumentType documentType;
        private String title;
        private String  issuingBody;
        private LocalDate issueDate;
        private LocalDate effectiveDate;
        private LocalDate expireDate;
        private String gazetteNumber;
        private DocumentStatus documentStatus;
        private String sourceUrl;
        private List<ChapterInfo> chapters;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChapterInfo {
        private Long id;
        private Integer chapterNumber;
        private String title;
        private String summary;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private Integer orderIndex;
        private List<SectionInfo> sections;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SectionInfo {
        private Long id;
        private Integer sectionNumber;
        private String title;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private Integer orderIndex;
        private List<ArticleInfo> articles;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ArticleInfo {
        private Long id;
        private Integer articleNumber;
        private String title;
        private String content;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private Integer orderIndex;
        private List<ClauseInfo> clauses;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClauseInfo {
        private Long id;
        private String clauseNumber;
        private String content;
        private LocalDate effectiveFrom;
        private LocalDate effectiveTo;
        private Integer orderIndex;
    }
}
