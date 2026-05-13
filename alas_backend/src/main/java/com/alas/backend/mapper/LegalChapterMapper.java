package com.alas.backend.mapper;

import com.alas.backend.dto.response.chapterResponse.ChapterByDocumentResponse;
import com.alas.backend.model.LegalChapter;

import java.util.List;

public class LegalChapterMapper {
    public static ChapterByDocumentResponse toChapterByDocumentResponse(LegalChapter legalChapter) {
        ChapterByDocumentResponse chapterByDocumentResponse = new ChapterByDocumentResponse();
        chapterByDocumentResponse.setId(legalChapter.getId());
        chapterByDocumentResponse.setChapterNumber(legalChapter.getChapterNumber());
        chapterByDocumentResponse.setTitle(legalChapter.getTitle());
        chapterByDocumentResponse.setSummary(legalChapter.getSummary());
        chapterByDocumentResponse.setOrderIndex(legalChapter.getOrderIndex());
        chapterByDocumentResponse.setEffectiveFrom(legalChapter.getEffectiveFrom());
        chapterByDocumentResponse.setEffectiveTo(legalChapter.getEffectiveTo());
        return chapterByDocumentResponse;
    }

    public static List<ChapterByDocumentResponse> toChapterByDocumentResponseList(List<LegalChapter> legalChapters) {
        return legalChapters.stream()
                .map(LegalChapterMapper::toChapterByDocumentResponse)
                .toList();
    }
}
