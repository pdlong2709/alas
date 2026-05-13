package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.sectionRequest.EditLegalSectionRequest;
import com.alas.backend.dto.request.sectionRequest.EditListSectionByChapterRequest;
import com.alas.backend.dto.request.sectionRequest.SectionByChapterRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.sectionResponse.SectionByChapterResponse;
import com.alas.backend.service.core.LegalSectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/legalSections")
public class LegalSectionController {
    private final LegalSectionService legalSectionService;

    @PostMapping("/getAllSectionsByChapter")
    public ApiResponse<List<SectionByChapterResponse>> getAllSectionsByChapter(@Valid @RequestBody SectionByChapterRequest sectionByChapterRequest){
        return ApiResponse.success(MessageCode.GET_ALL_SECTIONS_BY_CHAPTER_SUCCESS.getMessage(), legalSectionService.getAllSectionsByChapter(sectionByChapterRequest));
    }

    @PostMapping("/edit")
    public ApiResponse<SectionByChapterResponse> editLegalSection(@Valid @RequestBody EditLegalSectionRequest editLegalSectionRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_SECTIONS_BY_CHAPTER_SUCCESS.getMessage(), legalSectionService.editLegalSection(editLegalSectionRequest));
    }

    @PostMapping("/editListByChapter")
    public ApiResponse<Void> editListSectionByChapter(@Valid @RequestBody EditListSectionByChapterRequest editListSectionByChapterRequest) {
        legalSectionService.editListSectionByChapter(editListSectionByChapterRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_SECTION_BY_CHAPTER_SUCCESS.getMessage(), null);
    }
}
