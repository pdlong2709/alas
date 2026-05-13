package com.alas.backend.service.core.impl;

import com.alas.backend.dto.request.chapterRequest.ChapterByDocumentRequest;
import com.alas.backend.dto.request.chapterRequest.EditLegalChapterRequest;
import com.alas.backend.dto.request.chapterRequest.EditListChapterByDocumentRequest;
import com.alas.backend.dto.response.chapterResponse.ChapterByDocumentResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalChapterMapper;
import com.alas.backend.model.LegalChapter;
import com.alas.backend.model.LegalDocument;
import com.alas.backend.repository.LegalChapterRepository;
import com.alas.backend.repository.LegalDocumentRepository;
import com.alas.backend.service.core.LegalChapterService;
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
public class LegalChapterServiceImpl implements LegalChapterService {
    private final LegalChapterRepository legalChapterRepository;
    private final LegalDocumentRepository legalDocumentRepository;

    @Override
    public List<ChapterByDocumentResponse> getAllChaptersByDocument(ChapterByDocumentRequest chapterByDocumentRequest) {
        if(chapterByDocumentRequest.getDocumentTitle() == null){
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument foundDocument = legalDocumentRepository.findByTitle(chapterByDocumentRequest.getDocumentTitle());

        if(foundDocument == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }

        List<LegalChapter> legalChapters = legalChapterRepository
                .findByDocument_Id(foundDocument.getId());
        if(legalChapters == null || legalChapters.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
        }
        return LegalChapterMapper.toChapterByDocumentResponseList(legalChapters);
    }

    @Override
    public ChapterByDocumentResponse editLegalChapter(EditLegalChapterRequest editLegalChapterRequest) {
        if (editLegalChapterRequest == null || editLegalChapterRequest.getId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
        }

        LegalChapter legalChapter = legalChapterRepository
                .findById(editLegalChapterRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER));

        legalChapter.setChapterNumber(editLegalChapterRequest.getChapterNumber());
        legalChapter.setTitle(editLegalChapterRequest.getTitle());
        legalChapter.setSummary(editLegalChapterRequest.getSummary());
        legalChapter.setOrderIndex(editLegalChapterRequest.getOrderIndex());
        legalChapter.setEffectiveFrom(editLegalChapterRequest.getEffectiveFrom());
        legalChapter.setEffectiveTo(editLegalChapterRequest.getEffectiveTo());

        LegalChapter updatedChapter = legalChapterRepository.save(legalChapter);
        return LegalChapterMapper.toChapterByDocumentResponse(updatedChapter);
    }

    @Override
    public void editListChapterByDocument(EditListChapterByDocumentRequest editListChapterByDocumentRequest) {
        if (editListChapterByDocumentRequest == null || editListChapterByDocumentRequest.getDocumentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument legalDocument = legalDocumentRepository
                .findById(editListChapterByDocumentRequest.getDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        List<EditLegalChapterRequest> incomingChapters = editListChapterByDocumentRequest.getEditChapterByDocumentRequestList();
        if (incomingChapters == null) {
            incomingChapters = List.of();
        }

        List<LegalChapter> existingChapters = legalChapterRepository.findByDocument_Id(legalDocument.getId());
        Map<Long, LegalChapter> existingChapterById = new HashMap<>();
        for (LegalChapter chapter : existingChapters) {
            existingChapterById.put(chapter.getId(), chapter);
        }

        List<LegalChapter> chaptersToUpsert = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        Set<Integer> seenChapterNumbers = new HashSet<>();

        for (EditLegalChapterRequest incomingChapter : incomingChapters) {
            validateChapterPayload(incomingChapter);

            if (!seenChapterNumbers.add(incomingChapter.getChapterNumber())) {
                throw new BusinessException(ErrorCode.DUPLICATE_LEGAL_CHAPTER_NUMBER);
            }

            LegalChapter targetChapter;
            if (incomingChapter.getId() != null) {
                if (!seenIds.add(incomingChapter.getId())) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
                }

                targetChapter = existingChapterById.remove(incomingChapter.getId());
                if (targetChapter == null) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
                }
            } else {
                targetChapter = new LegalChapter();
                targetChapter.setDocument(legalDocument);
            }

            targetChapter.setChapterNumber(incomingChapter.getChapterNumber());
            targetChapter.setTitle(incomingChapter.getTitle());
            targetChapter.setSummary(incomingChapter.getSummary());
            targetChapter.setEffectiveFrom(incomingChapter.getEffectiveFrom());
            targetChapter.setEffectiveTo(incomingChapter.getEffectiveTo());
            chaptersToUpsert.add(targetChapter);
        }

        if (!existingChapterById.isEmpty()) {
            legalChapterRepository.deleteAll(existingChapterById.values());
        }

        chaptersToUpsert.sort(Comparator.comparing(
                LegalChapter::getChapterNumber,
                Comparator.nullsLast(Integer::compareTo)
        ));
        for (int i = 0; i < chaptersToUpsert.size(); i++) {
            chaptersToUpsert.get(i).setOrderIndex(i + 1);
        }

        if (!chaptersToUpsert.isEmpty()) {
            legalChapterRepository.saveAll(chaptersToUpsert);
        }
    }

    private void validateChapterPayload(EditLegalChapterRequest editLegalChapterRequest) {
        if (editLegalChapterRequest.getChapterNumber() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
        }
//
//        if (editLegalChapterRequest.getTitle() == null || editLegalChapterRequest.getTitle().isBlank()) {
//            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
//        }
//
//        if (editLegalChapterRequest.getSummary() == null || editLegalChapterRequest.getSummary().isBlank()) {
//            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
//        }
    }
}
