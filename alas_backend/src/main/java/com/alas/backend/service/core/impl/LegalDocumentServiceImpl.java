package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import com.alas.backend.dto.request.chapterRequest.EditLegalChapterRequest;
import com.alas.backend.dto.request.lawRequest.*;
import com.alas.backend.dto.response.chapterResponse.ChapterByDocumentResponse;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.LegalDocumentResponse;
import com.alas.backend.dto.response.lawResponse.StatisticDocumentResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalChapterMapper;
import com.alas.backend.mapper.LegalDocumentMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.LegalDocumentService;
import com.alas.backend.service.embedding.EmbeddingGenerationService;
import com.alas.backend.service.pinecone.PineconeVectorService;
import com.alas.backend.utils.CreateLegalDocumentUtil;
import com.alas.backend.utils.LegalEffectivenessFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import static com.alas.backend.utils.Validator.isBlank;

@Service
@RequiredArgsConstructor
public class LegalDocumentServiceImpl implements LegalDocumentService {
    private final LegalDocumentRepository legalDocumentRepository;
    private final CreateLegalDocumentUtil createLegalDocumentUtil;
    private final LegalChapterRepository chapterRepository;
    private final LegalSectionRepository sectionRepository;
    private final LegalArticleRepository articleRepository;
    private final LegalClauseRepository clauseRepository;
    private final LegalReferenceMappingRepository legalReferenceMappingRepository;
    private final LegalReferenceMappingUnitRepository legalReferenceMappingUnitRepository;
    private final UserRepository userRepository;
    private final EmbeddingGenerationService embeddingGenerationService;
    private final PineconeVectorService pineconeVectorService;
    @Value("${pinecone.index-names.articles}")
    private String articlesNamespace;

    @Value("${pinecone.index-names.clauses}")
    private String clausesNamespace;

    @Override
    public LawByStatusResponse.DocumentInfo getLawByStatus(LawByStatusRequest request) {
        LegalDocument legalDocument = legalDocumentRepository.findById(request.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        legalDocument.getChapters().forEach(ch -> {
            ch.getSections().forEach(sec -> {
                sec.getArticles().forEach(art -> {
                    art.getClauses().size();
                });
            });
        });

        LawByStatusResponse.DocumentInfo dto =
                LegalDocumentMapper.toDocumentInfo(legalDocument);

        return LegalEffectivenessFilter.filter(dto, LocalDate.now());
    }

    @Override
    public Page<LegalDocumentResponse> findAllByStatus(LegalDocumentByStatusRequest legalDocumentByStatusRequest) {
        Pageable pageable = PageRequest.of(
                legalDocumentByStatusRequest.getPage(),
                legalDocumentByStatusRequest.getSize(),
                Sort.by("createdAt").ascending());
        Page<LegalDocument> legalDocuments =
                legalDocumentRepository.findAllByStatus(legalDocumentByStatusRequest.getStatus(), pageable);
        if (legalDocuments.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }
        return LegalDocumentMapper.toPageLegalDocumentResponse(legalDocuments);
    }

    @Override
    public List<LegalDocumentResponse> findAllByStatusNoPage(LegalDocumentNoPageRequest legalDocumentNoPageRequest) {
        List<LegalDocument> legalDocuments =
                legalDocumentRepository.findAllByStatus(legalDocumentNoPageRequest.getStatus());
        if (legalDocuments.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }
        return LegalDocumentMapper.toLegalDocumentResponseList(legalDocuments);
    }

    @Override
    public Page<LegalDocumentResponse> filterLegalDocument(FilterLegalDocumentRequest filterLegalDocumentRequest) {
        Pageable pageable = PageRequest.of(
                filterLegalDocumentRequest.getPage(),
                filterLegalDocumentRequest.getSize(),
                Sort.by("createdAt").ascending());
        Page<LegalDocument> legalDocuments = legalDocumentRepository.filterDocument(
                filterLegalDocumentRequest.getDocumentCode(),
                filterLegalDocumentRequest.getDocumentType(),
                filterLegalDocumentRequest.getEffectiveDate(),
                filterLegalDocumentRequest.getExpiredDate(),
                filterLegalDocumentRequest.getIssueDate(),
                filterLegalDocumentRequest.getIssuingBody(),
                filterLegalDocumentRequest.getDocumentStatus(),
                filterLegalDocumentRequest.getTitle(),
                pageable);

        if (legalDocuments == null || legalDocuments.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }

        return LegalDocumentMapper.toPageLegalDocumentResponse(legalDocuments);
    }

    @Override
    public LawByStatusResponse.DocumentInfo saveDocument(CreateDocumentRequest request) {

        createLegalDocumentUtil.validateCreateDocumentRequest(request);
        createLegalDocumentUtil.normalizeRequest(request);
        createLegalDocumentUtil.validateDateLogic(request);
        createLegalDocumentUtil.validateLegalStructure(request);

        if (legalDocumentRepository.existsByDocumentCodeAndStatusNot(
                request.getDocumentCode(),
                DocumentStatus.INVALID)) {
            throw new BusinessException(ErrorCode.DUPLICATE_DOCUMENT_CODE);
        }

        LegalDocument document = new LegalDocument();
        document.setDocumentCode(request.getDocumentCode());
        document.setDocumentType(request.getDocumentType());
        document.setTitle(request.getTitle());
        document.setIssuingBody(request.getIssuingBody());
        document.setIssueDate(request.getIssueDate());
        document.setEffectiveDate(request.getEffectiveDate());
        document.setExpireDate(request.getExpireDate());
        document.setGazetteNumber(request.getGazetteNumber());
        document.setStatus(DocumentStatus.DRAFT);
        document.setSourceUrl(request.getSourceUrl());

        LegalDocument savedDocument = legalDocumentRepository.save(document);

        List<CreateDocumentRequest.ChapterRequest> chapters = request.getChapters();

        if (chapters == null || chapters.isEmpty()) {
            // Văn bản không có chapter/section thì tạo phantom chapter + phantom section
            CreateDocumentRequest.SectionRequest phantomSection = new CreateDocumentRequest.SectionRequest();
            phantomSection.setArticles(request.getArticles());

            CreateDocumentRequest.ChapterRequest phantomChapter = new CreateDocumentRequest.ChapterRequest();
            phantomChapter.setSections(List.of(phantomSection));

            chapters = List.of(phantomChapter);
        }

        for (CreateDocumentRequest.ChapterRequest chapterReq : chapters) {

            LegalChapter savedChapter = chapterRepository.save(
                    createLegalDocumentUtil.createChapter(savedDocument, chapterReq)
            );

            if (chapterReq.getSections() == null) continue;

            for (CreateDocumentRequest.SectionRequest sectionReq : chapterReq.getSections()) {

                LegalSection savedSection = sectionRepository.save(
                        createLegalDocumentUtil.createSection(savedChapter, sectionReq)
                );

                if (sectionReq.getArticles() == null) continue;

                for (CreateDocumentRequest.ArticleRequest articleReq : sectionReq.getArticles()) {

                    LegalArticle savedArticle = articleRepository.save(
                            createLegalDocumentUtil.createArticle(savedSection, articleReq)
                    );

                    if (articleReq.getClauses() == null) continue;

                    for (CreateDocumentRequest.ClauseRequest clauseReq : articleReq.getClauses()) {
                        clauseRepository.save(
                                createLegalDocumentUtil.createClause(savedArticle, clauseReq)
                        );
                    }
                }
            }
        }

        return LegalDocumentMapper.toDocumentInfo(savedDocument);
    }

    @Override
    public StatisticDocumentResponse statisticDocument(StatisticDocumentRequest statisticDocumentRequest) {
        if (statisticDocumentRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(statisticDocumentRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (!foundUser.getRole().equals(UserRole.ADMIN)) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (foundUser.getStatus().equals(UserStatus.INACTIVE)) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        Long draftDocument = legalDocumentRepository.countByStatus(DocumentStatus.DRAFT);
        Long validDocument = legalDocumentRepository.countByStatus(DocumentStatus.VALID);
        Long inValidDocument = legalDocumentRepository.countByStatus(DocumentStatus.INVALID);
        Long total = draftDocument + validDocument + inValidDocument;

        StatisticDocumentResponse statisticDocumentResponse = new StatisticDocumentResponse();
        statisticDocumentResponse.setTotal(total != null ? total : 0L);
        statisticDocumentResponse.setDraftDocument(draftDocument != null ? draftDocument : 0L);
        statisticDocumentResponse.setValidDocument(validDocument != null ? validDocument : 0L);
        statisticDocumentResponse.setInValidDocument(inValidDocument != null ? inValidDocument : 0L);

        return statisticDocumentResponse;
    }

    @Override
    public Page<LegalDocumentResponse> findAllLegalDocument(LegalDocumentRequest legalDocumentRequest) {
        Pageable pageable = PageRequest.of(
                legalDocumentRequest.getPage(),
                legalDocumentRequest.getSize(),
                Sort.by("createdAt").ascending());
        Page<LegalDocument> legalDocuments = legalDocumentRepository.findAll(pageable);
        if (legalDocuments.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }
        return LegalDocumentMapper.toPageLegalDocumentResponse(legalDocuments);
    }

    @Override
    public Page<LegalDocumentResponse> findAllValidLegalDocument(LegalDocumentRequest legalDocumentRequest) {
        Pageable pageable = PageRequest.of(
                legalDocumentRequest.getPage(),
                legalDocumentRequest.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
        Page<LegalDocument> legalDocuments = legalDocumentRepository.findAllValidDocument(pageable);
        if (legalDocuments.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }
        return LegalDocumentMapper.toPageLegalDocumentResponse(legalDocuments);
    }

    @Override
    public void validOrInValidDocument(ValidDocumentRequest request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (!UserRole.ADMIN.equals(user.getRole())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (UserStatus.INACTIVE.equals(user.getStatus())) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        if (request.getDocumentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument document = legalDocumentRepository.findById(request.getDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        DocumentStatus currentStatus = document.getStatus();


        // Case 1: DRAFT sang VALID
        if (DocumentStatus.DRAFT.equals(currentStatus)) {
            document.setStatus(DocumentStatus.VALID);
            legalDocumentRepository.saveAndFlush(document);
            embeddingGenerationService.generateArticleEmbeddings();
            embeddingGenerationService.generateClauseEmbeddings();
            return;
        }

        // Case 2: VALID sang INVALID
        if (DocumentStatus.VALID.equals(currentStatus)) {
            document.setStatus(DocumentStatus.INVALID);

            String currentCode = document.getDocumentCode();

            if (currentCode != null && !currentCode.contains("Hết hiệu lực")) {
                document.setDocumentCode(
                        currentCode + " - Hết hiệu lực [ID:" + document.getId() + "]"
                );
            }

            String currentTitle = document.getTitle();

            if (currentTitle != null && !currentTitle.contains("Hết hiệu lực")) {
                document.setTitle(
                        currentTitle + " - Hết hiệu lực [ID:" + document.getId() + "]"
                );
            }

            List<String> articleIdsToDelete = new ArrayList<>();
            List<String> clauseIdsToDelete = new ArrayList<>();

            List<LegalChapter> foundChapters = chapterRepository.findByDocument_Id(document.getId());
            if (foundChapters != null && !foundChapters.isEmpty()) {
                for (LegalChapter foundChapter : foundChapters) {
                    List<LegalSection> foundSections = sectionRepository.findLegalSectionByChapter_Id(foundChapter.getId());
                    if (foundSections != null && !foundSections.isEmpty()) {
                        for (LegalSection foundSection : foundSections) {
                            List<LegalArticle> foundArticles = articleRepository.findLegalArticlesBySection_Id(foundSection.getId());
                            if (foundArticles != null && !foundArticles.isEmpty()) {
                                for (LegalArticle foundArticle : foundArticles) {
                                    articleIdsToDelete.add(foundArticle.getId().toString());

                                    List<LegalClause> foundClauses = clauseRepository.findLegalClausesByArticle_Id(foundArticle.getId());
                                    if (foundClauses != null && !foundClauses.isEmpty()) {
                                        for (LegalClause foundClause : foundClauses) {
                                            clauseIdsToDelete.add(foundClause.getId().toString());
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            if (!articleIdsToDelete.isEmpty()) {
                pineconeVectorService.deleteVectors(articlesNamespace, articleIdsToDelete);
            }
            if (!clauseIdsToDelete.isEmpty()) {
                pineconeVectorService.deleteVectors(clausesNamespace, clauseIdsToDelete);
            }

            List<LegalReferenceMapping> mappings = legalReferenceMappingRepository
                            .findBySourceDocument_IdOrTargetDocument_Id(document.getId(), document.getId());

            if (mappings != null && !mappings.isEmpty()) {
                legalReferenceMappingRepository.deleteAll(mappings);
            }

            legalDocumentRepository.save(document);
            return;
        }

        // Case 3: INVALID (không cho chuyển tiếp)
        if (DocumentStatus.INVALID.equals(currentStatus)) {
            throw new BusinessException(ErrorCode.DOCUMENT_ALREADY_INVALID);
        }

        // Case 4: trạng thái khác
        throw new BusinessException(ErrorCode.UNSUPPORTED_DOCUMENT_STATUS);
    }

    @Override
    public LegalDocumentResponse editLegalDocument(EditDocumentRequest editDocumentRequest) {
        if (editDocumentRequest == null || editDocumentRequest.getId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        if (isBlank(editDocumentRequest.getDocumentCode())) {
            throw new BusinessException(ErrorCode.DOCUMENT_CODE_REQUIRED);
        }

        if (editDocumentRequest.getDocumentType() == null) {
            throw new BusinessException(ErrorCode.DOCUMENT_TYPE_REQUIRED);
        }

        if (isBlank(editDocumentRequest.getTitle())) {
            throw new BusinessException(ErrorCode.TITLE_REQUIRED);
        }

        if (isBlank(editDocumentRequest.getIssuingBody())) {
            throw new BusinessException(ErrorCode.ISSUING_BODY_REQUIRED);
        }

        if (editDocumentRequest.getIssueDate() == null) {
            throw new BusinessException(ErrorCode.ISSUE_DATE_REQUIRED);
        }

        if (editDocumentRequest.getEffectiveDate() == null) {
            throw new BusinessException(ErrorCode.EFFECTIVE_DATE_REQUIRED);
        }

        if (editDocumentRequest.getExpireDate() == null) {
            throw new BusinessException(ErrorCode.EXPIRE_DATE_REQUIRED);
        }

        if (editDocumentRequest.getIssueDate().isAfter(LocalDate.now())) {
            throw new BusinessException(ErrorCode.INVALID_ISSUE_DATE_FUTURE);
        }

        if (editDocumentRequest.getEffectiveDate().isBefore(editDocumentRequest.getIssueDate())) {
            throw new BusinessException(ErrorCode.INVALID_EFFECTIVE_DATE);
        }

        if (editDocumentRequest.getExpireDate().isBefore(editDocumentRequest.getEffectiveDate())) {
            throw new BusinessException(ErrorCode.INVALID_EXPIRE_DATE);
        }

        String normalizedDocumentCode = editDocumentRequest.getDocumentCode().trim();
        LegalDocument legalDocument = legalDocumentRepository
                .findById(editDocumentRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        DocumentStatus currentStatus = legalDocument.getStatus();

        if (DocumentStatus.VALID.equals(currentStatus)) {

            if (!Objects.equals(editDocumentRequest.getDocumentCode(), legalDocument.getDocumentCode()) ||
                    !Objects.equals(editDocumentRequest.getDocumentType(), legalDocument.getDocumentType()) ||
                    !Objects.equals(editDocumentRequest.getTitle(), legalDocument.getTitle()) ||
                    !Objects.equals(editDocumentRequest.getIssuingBody(), legalDocument.getIssuingBody()) ||
                    !Objects.equals(editDocumentRequest.getIssueDate(), legalDocument.getIssueDate()) ||
                    !Objects.equals(editDocumentRequest.getEffectiveDate(), legalDocument.getEffectiveDate()) ||
                    !Objects.equals(editDocumentRequest.getExpireDate(), legalDocument.getExpireDate()) ||
                    !Objects.equals(editDocumentRequest.getGazetteNumber(), legalDocument.getGazetteNumber())) {

                throw new BusinessException(ErrorCode.VALID_DOCUMENT_ONLY_ALLOW_UPDATE_SOURCE_URL);
            }

            legalDocument.setSourceUrl(editDocumentRequest.getSourceUrl() != null
                    ? editDocumentRequest.getSourceUrl().trim()
                    : null);

            LegalDocument updated = legalDocumentRepository.save(legalDocument);
            return LegalDocumentMapper.toLegalDocumentResponse(updated);
        }

        if (!DocumentStatus.DRAFT.equals(currentStatus)) {
            throw new BusinessException(ErrorCode.ONLY_DRAFT_DOCUMENT_CAN_BE_EDITED);
        }

        if (legalDocumentRepository.existsByDocumentCodeAndIdNot(normalizedDocumentCode, editDocumentRequest.getId())) {
            throw new BusinessException(ErrorCode.DUPLICATE_DOCUMENT_CODE);
        }

        legalDocument.setDocumentCode(normalizedDocumentCode);
        legalDocument.setDocumentType(editDocumentRequest.getDocumentType());
        legalDocument.setTitle(editDocumentRequest.getTitle().trim());
        legalDocument.setIssuingBody(editDocumentRequest.getIssuingBody().trim());
        legalDocument.setIssueDate(editDocumentRequest.getIssueDate());
        legalDocument.setEffectiveDate(editDocumentRequest.getEffectiveDate());
        legalDocument.setExpireDate(editDocumentRequest.getExpireDate());
        legalDocument.setGazetteNumber(editDocumentRequest.getGazetteNumber() != null
                ? editDocumentRequest.getGazetteNumber().trim()
                : null);
        legalDocument.setSourceUrl(editDocumentRequest.getSourceUrl() != null
                ? editDocumentRequest.getSourceUrl().trim()
                : null);

        LegalDocument updated = legalDocumentRepository.save(legalDocument);
        return LegalDocumentMapper.toLegalDocumentResponse(updated);
    }
}
