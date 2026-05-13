package com.alas.backend.service.core;

import com.alas.backend.dto.request.chapterRequest.ChapterByDocumentRequest;
import com.alas.backend.dto.request.chapterRequest.EditLegalChapterRequest;
import com.alas.backend.dto.request.chapterRequest.EditListChapterByDocumentRequest;
import com.alas.backend.dto.response.chapterResponse.ChapterByDocumentResponse;

import java.util.List;

public interface LegalChapterService {
    List<ChapterByDocumentResponse> getAllChaptersByDocument(ChapterByDocumentRequest chapterByDocumentRequest);

    ChapterByDocumentResponse editLegalChapter(EditLegalChapterRequest editLegalChapterRequest);

    void editListChapterByDocument(EditListChapterByDocumentRequest editListChapterByDocumentRequest);
}
