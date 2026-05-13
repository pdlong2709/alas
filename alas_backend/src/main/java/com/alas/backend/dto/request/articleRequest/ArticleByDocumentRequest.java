package com.alas.backend.dto.request.articleRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ArticleByDocumentRequest {
    private String documentTitle;
}
