package com.alas.backend.dto.request.articleRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditListArticleByDocumentRequest {
    private Long documentId;
    private List<EditArticleBySectionInListRequest> editArticleByDocumentRequestList;
}

