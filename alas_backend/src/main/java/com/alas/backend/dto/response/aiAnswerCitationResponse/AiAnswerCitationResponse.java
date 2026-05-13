package com.alas.backend.dto.response.aiAnswerCitationResponse;

import com.alas.backend.common.enums.DocumentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
@Builder
public class AiAnswerCitationResponse {
    private Long aiAnswerId;
    private Integer legalArticleNumber;
    private String legalClauseNumber;
    private String quote;
    private String documentCode;
    private String documentTitle;
    private DocumentType documentType;
}