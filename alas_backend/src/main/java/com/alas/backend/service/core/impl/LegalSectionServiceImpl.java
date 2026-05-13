package com.alas.backend.service.core.impl;

import com.alas.backend.dto.request.sectionRequest.SectionByChapterRequest;
import com.alas.backend.dto.request.sectionRequest.EditLegalSectionRequest;
import com.alas.backend.dto.request.sectionRequest.EditListSectionByChapterRequest;
import com.alas.backend.dto.response.sectionResponse.SectionByChapterResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalSectionMapper;
import com.alas.backend.model.LegalChapter;
import com.alas.backend.model.LegalDocument;
import com.alas.backend.model.LegalSection;
import com.alas.backend.repository.LegalChapterRepository;
import com.alas.backend.repository.LegalDocumentRepository;
import com.alas.backend.repository.LegalSectionRepository;
import com.alas.backend.service.core.LegalSectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LegalSectionServiceImpl implements LegalSectionService {
    private final LegalSectionRepository legalSectionRepository;
    private final LegalDocumentRepository legalDocumentRepository;
    private final LegalChapterRepository legalChapterRepository;

    @Override
    public List<SectionByChapterResponse> getAllSectionsByChapter(SectionByChapterRequest sectionByChapterRequest) {
        if(sectionByChapterRequest.getDocumentTitle() == null){
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument foundDocument = legalDocumentRepository.findByTitle(sectionByChapterRequest.getDocumentTitle());

        if(foundDocument == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }

        if(sectionByChapterRequest.getChapterNumber() == null){
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
        }

        LegalChapter foundChapter = legalChapterRepository
                .findByDocument_IdAndChapterNumber(foundDocument.getId(), sectionByChapterRequest.getChapterNumber());

        if(foundChapter == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
        }

        List<LegalSection> legalSections = legalSectionRepository.findLegalSectionByChapter_Id(foundChapter.getId());

        if(legalSections == null ||  legalSections.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
        }

        return LegalSectionMapper.toSectionByChapterResponseList(legalSections);
    }

    @Override
    public SectionByChapterResponse editLegalSection(EditLegalSectionRequest editLegalSectionRequest) {
        if (editLegalSectionRequest == null || editLegalSectionRequest.getId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_SECTION);
        }

        LegalSection legalSection = legalSectionRepository
                .findById(editLegalSectionRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION));

        legalSection.setSectionNumber(editLegalSectionRequest.getSectionNumber());
        legalSection.setTitle(editLegalSectionRequest.getTitle());
        legalSection.setOrderIndex(editLegalSectionRequest.getOrderIndex());
        legalSection.setEffectiveFrom(editLegalSectionRequest.getEffectiveFrom());
        legalSection.setEffectiveTo(editLegalSectionRequest.getEffectiveTo());

        LegalSection updatedSection = legalSectionRepository.save(legalSection);
        return LegalSectionMapper.toSectionByChapterResponse(updatedSection);
    }

    @Override
    public void editListSectionByChapter(EditListSectionByChapterRequest editListSectionByChapterRequest) {
        if (editListSectionByChapterRequest == null || editListSectionByChapterRequest.getChapterId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
        }

        LegalChapter legalChapter = legalChapterRepository
                .findById(editListSectionByChapterRequest.getChapterId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER));

        List<EditLegalSectionRequest> incomingSections = editListSectionByChapterRequest.getEditSectionByChapterRequestList();
        if (incomingSections == null) {
            incomingSections = List.of();
        }

        List<LegalSection> existingSections = legalSectionRepository.findLegalSectionByChapter_Id(legalChapter.getId());
        Map<Long, LegalSection> existingSectionById = new HashMap<>();
        for (LegalSection section : existingSections) {
            existingSectionById.put(section.getId(), section);
        }

        List<LegalSection> sectionsToUpsert = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        Set<Integer> seenSectionNumbers = new HashSet<>();

        for (EditLegalSectionRequest incomingSection : incomingSections) {
            if (!seenSectionNumbers.add(incomingSection.getSectionNumber())) {
                throw new BusinessException(ErrorCode.DUPLICATE_LEGAL_SECTION_NUMBER);
            }

            LegalSection targetSection;
            if (incomingSection.getId() != null) {
                if (!seenIds.add(incomingSection.getId())) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
                }

                targetSection = existingSectionById.remove(incomingSection.getId());
                if (targetSection == null) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
                }
            } else {
                targetSection = new LegalSection();
                targetSection.setChapter(legalChapter);
            }

            targetSection.setSectionNumber(incomingSection.getSectionNumber());
            targetSection.setTitle(incomingSection.getTitle());
            targetSection.setEffectiveFrom(incomingSection.getEffectiveFrom());
            targetSection.setEffectiveTo(incomingSection.getEffectiveTo());
            sectionsToUpsert.add(targetSection);
        }

        if (!existingSectionById.isEmpty()) {
            legalSectionRepository.deleteAll(existingSectionById.values());
        }

        sectionsToUpsert.sort(Comparator.comparing(
                LegalSection::getSectionNumber,
                Comparator.nullsLast(Integer::compareTo)
        ));
        for (int i = 0; i < sectionsToUpsert.size(); i++) {
            sectionsToUpsert.get(i).setOrderIndex(i + 1);
        }

        if (!sectionsToUpsert.isEmpty()) {
            legalSectionRepository.saveAll(sectionsToUpsert);
        }
    }
}
