package com.alas.backend.service.core.impl;

import com.alas.backend.dto.request.clauseRequest.ClauseByArticleRequest;
import com.alas.backend.dto.request.clauseRequest.EditLegalClauseRequest;
import com.alas.backend.dto.response.clauseResponse.ClauseByArticleResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalClauseMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.LegalClauseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LegalClauseServiceImpl implements LegalClauseService {
    private final LegalDocumentRepository legalDocumentRepository;
    private final LegalChapterRepository legalChapterRepository;
    private final LegalSectionRepository legalSectionRepository;
    private final LegalArticleRepository legalArticleRepository;
    private final LegalClauseRepository legalClauseRepository;

    @Override
    public List<ClauseByArticleResponse> getAllClausesByArticle(ClauseByArticleRequest clauseByArticleRequest) {

        if (clauseByArticleRequest.getDocumentTitle() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument foundDocument = legalDocumentRepository
                .findByTitle(clauseByArticleRequest.getDocumentTitle());

        if (foundDocument == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }

        if (clauseByArticleRequest.getArticleNumber() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
        }

        LegalArticle foundArticle;

        if (clauseByArticleRequest.getChapterNumber() == null || clauseByArticleRequest.getSectionNumber() == null) {
            foundArticle = legalArticleRepository
                    .findBySection_Chapter_Document_IdAndArticleNumber(
                            foundDocument.getId(),
                            clauseByArticleRequest.getArticleNumber());

            if (foundArticle == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
            }
        } else {
            LegalChapter foundChapter = legalChapterRepository
                    .findByDocument_IdAndChapterNumber(
                            foundDocument.getId(),
                            clauseByArticleRequest.getChapterNumber());

            if (foundChapter == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
            }

            LegalSection foundSection = legalSectionRepository
                    .findByChapter_IdAndSectionNumber(
                            foundChapter.getId(),
                            clauseByArticleRequest.getSectionNumber());

            if (foundSection == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
            }

            foundArticle = legalArticleRepository
                    .findBySection_IdAndArticleNumber(
                            foundSection.getId(),
                            clauseByArticleRequest.getArticleNumber());

            if (foundArticle == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
            }
        }

        List<LegalClause> legalClauses =
                legalClauseRepository.findLegalClausesByArticle_Id(foundArticle.getId());

        if (legalClauses == null || legalClauses.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CLAUSE);
        }

        return LegalClauseMapper.toClauseByArticleResponseList(legalClauses);
    }

    @Override
    public ClauseByArticleResponse editLegalClause(EditLegalClauseRequest editLegalClauseRequest) {
        if (editLegalClauseRequest == null || editLegalClauseRequest.getId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CLAUSE);
        }

        LegalClause legalClause = legalClauseRepository
                .findById(editLegalClauseRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CLAUSE));

        legalClause.setClauseNumber(editLegalClauseRequest.getClauseNumber());
        legalClause.setContent(editLegalClauseRequest.getContent());
        legalClause.setEffectiveFrom(editLegalClauseRequest.getEffectiveFrom());
        legalClause.setEffectiveTo(editLegalClauseRequest.getEffectiveTo());
        legalClause.setOrderIndex(editLegalClauseRequest.getOrderIndex());

        LegalClause updatedClause = legalClauseRepository.save(legalClause);

        return LegalClauseMapper.toClauseByArticleResponse(updatedClause);
    }
}
