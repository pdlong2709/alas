package com.alas.backend.dto.request.chapterRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditListChapterByDocumentRequest {
    private Long documentId;
    private List<EditLegalChapterRequest> editChapterByDocumentRequestList;
}

