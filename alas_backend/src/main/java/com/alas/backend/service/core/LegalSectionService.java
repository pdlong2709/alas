package com.alas.backend.service.core;

import com.alas.backend.dto.request.sectionRequest.SectionByChapterRequest;
import com.alas.backend.dto.request.sectionRequest.EditLegalSectionRequest;
import com.alas.backend.dto.request.sectionRequest.EditListSectionByChapterRequest;
import com.alas.backend.dto.response.sectionResponse.SectionByChapterResponse;

import java.util.List;

public interface LegalSectionService {
    List<SectionByChapterResponse> getAllSectionsByChapter (SectionByChapterRequest sectionByChapterRequest);

    SectionByChapterResponse editLegalSection(EditLegalSectionRequest editLegalSectionRequest);

    void editListSectionByChapter(EditListSectionByChapterRequest editListSectionByChapterRequest);
}
