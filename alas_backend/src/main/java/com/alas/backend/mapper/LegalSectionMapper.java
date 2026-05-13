package com.alas.backend.mapper;

import com.alas.backend.dto.response.sectionResponse.SectionByChapterResponse;
import com.alas.backend.model.LegalSection;

import java.util.List;

public class LegalSectionMapper {
    public static SectionByChapterResponse toSectionByChapterResponse(LegalSection legalSection) {
        SectionByChapterResponse sectionByChapterResponse = new SectionByChapterResponse();
        sectionByChapterResponse.setId(legalSection.getId());
        sectionByChapterResponse.setSectionNumber(legalSection.getSectionNumber());
        sectionByChapterResponse.setTitle(legalSection.getTitle());
        sectionByChapterResponse.setOrderIndex(legalSection.getOrderIndex());
        sectionByChapterResponse.setEffectiveFrom(legalSection.getEffectiveFrom());
        sectionByChapterResponse.setEffectiveTo(legalSection.getEffectiveTo());
        return sectionByChapterResponse;
    }

    public static List<SectionByChapterResponse> toSectionByChapterResponseList(List<LegalSection> legalSectionList) {
        return legalSectionList.stream()
                .map(LegalSectionMapper::toSectionByChapterResponse)
                .toList();
    }
}
