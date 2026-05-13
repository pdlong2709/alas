package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.chapterRequest.ChapterByDocumentRequest;
import com.alas.backend.dto.request.chapterRequest.EditLegalChapterRequest;
import com.alas.backend.dto.request.chapterRequest.EditListChapterByDocumentRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.chapterResponse.ChapterByDocumentResponse;
import com.alas.backend.service.core.LegalChapterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/alas/legalChapters")
@RequiredArgsConstructor
public class LegalChapterController {
    private final LegalChapterService legalChapterService;

    @PostMapping("/getAllChaptersByDocument")
    public ApiResponse<List<ChapterByDocumentResponse>> getAllChaptersByDocument(@Valid @RequestBody ChapterByDocumentRequest chapterByDocumentRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_CHAPTERS_BY_DOCUMENT_SUCCESS.getMessage(), legalChapterService.getAllChaptersByDocument(chapterByDocumentRequest));
    }

    @PostMapping("/edit")
    public ApiResponse<ChapterByDocumentResponse> editLegalChapter(@Valid @RequestBody EditLegalChapterRequest editLegalChapterRequest) {
        return ApiResponse.success(MessageCode.EDIT_LEGAL_CHAPTER_SUCCESS.getMessage(), legalChapterService.editLegalChapter(editLegalChapterRequest));
    }

    @PostMapping("/editListChapter")
    public ApiResponse<Void> editListChapterByDocument(@Valid @RequestBody EditListChapterByDocumentRequest editListChapterByDocumentRequest) {
        legalChapterService.editListChapterByDocument(editListChapterByDocumentRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_CHAPTER_BY_DOCUMENT_SUCCESS.getMessage(), null);
    }
}
