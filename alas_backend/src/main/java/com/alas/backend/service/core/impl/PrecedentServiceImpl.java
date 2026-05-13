package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.CourtLevel;
import com.alas.backend.common.enums.PrecedentStatus;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentFilterResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentStatisticResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.PrecedentMapper;
import com.alas.backend.model.Precedent;
import com.alas.backend.model.User;
import com.alas.backend.repository.PrecedentRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.PrecedentService;
import com.alas.backend.service.embedding.EmbeddingGenerationService;
import com.alas.backend.service.pinecone.PineconeVectorService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrecedentServiceImpl implements PrecedentService {
    private final PrecedentRepository precedentRepository;
    private final EmbeddingGenerationService embeddingGenerationService;

    private static final int DEFAULT_PAGE = 0;
    private static final int DEFAULT_SIZE = 5;
    private final UserRepository userRepository;
    private final PineconeVectorService pineconeVectorService;
    @Value("${pinecone.index-names.precedents}")
    private String precedentNamespace;

    @Override
    public Page<PrecedentResponse> getAllValidPrecedents(GetAllValidPrecedentRequest request) {
        int safePage = DEFAULT_PAGE;
        int safeSize = DEFAULT_SIZE;

        if (request != null) {
            safePage = Math.max(request.getPage(), 0);
            safeSize = request.getSize() > 0 ? request.getSize() : DEFAULT_SIZE;
        }

        Pageable pageable = PageRequest.of(safePage, safeSize);
        Page<Precedent> precedents = precedentRepository.getAllValidPrecedents(pageable);
        return PrecedentMapper.toPrecedentResponseUserPage(precedents);
    }

    @Override
    public List<PrecedentResponse> getAllPrecedents() {
        List<Precedent> precedents = precedentRepository.findAll();
        return PrecedentMapper.toPrecedentResponseList(precedents);
    }

    @Override
    public PrecedentResponse getDetailPrecedent(DetailPrecedentRequest detailPrecedentRequest) {
        if (detailPrecedentRequest.getPrecedentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT);
        }

        Precedent precedent = precedentRepository
                .findById(detailPrecedentRequest.getPrecedentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_PRECEDENT));

        return PrecedentMapper.toPrecedentResponse(precedent);
    }

    @Override
    public Page<PrecedentResponse> filterPrecedent(FilterPrecedentRequest filterPrecedentRequest) {
        int safePage = DEFAULT_PAGE;
        int safeSize = DEFAULT_SIZE;

        if (filterPrecedentRequest != null) {
            safePage = Math.max(filterPrecedentRequest.getPage(), 0);
            safeSize = filterPrecedentRequest.getSize() > 0 ? filterPrecedentRequest.getSize() : DEFAULT_SIZE;
        }

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Precedent> precedents = precedentRepository.filterPrecedent(
                filterPrecedentRequest.getPrecedentNumber(),
                filterPrecedentRequest.getTitle(),
                filterPrecedentRequest.getCourtLevel(),
                filterPrecedentRequest.getApprovalDateFrom(),
                filterPrecedentRequest.getApprovalDateTo(),
                filterPrecedentRequest.getAnnouncementDateFrom(),
                filterPrecedentRequest.getAnnouncementDateTo(),
                filterPrecedentRequest.getAnnouncementNumber(),
                pageable
        );

        if (precedents == null || precedents.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_PRECEDENT);
        }

        return PrecedentMapper.toPrecedentResponseUserPage(precedents);
    }

    @Override
    public Page<PrecedentFilterResponse> filterPrecedentAdmin(FilterPrecedentAdminRequest request) {
        int safePage = DEFAULT_PAGE;
        int safeSize = DEFAULT_SIZE;

        if (request != null) {
            safePage = Math.max(request.getPage(), 0);
            safeSize = request.getSize() > 0 ? request.getSize() : DEFAULT_SIZE;
        }

        Pageable pageable = PageRequest.of(safePage, safeSize);

        Page<Precedent> precedentPage = precedentRepository.filterPrecedentAdmin(
                request != null ? request.getSearchTerm() : null,
                request != null ? request.getCourtLevel() : null,
                request != null ? request.getApprovalDateFrom() : null,
                request != null ? request.getApprovalDateTo() : null,
                request != null ? request.getAnnouncementDateFrom() : null,
                request != null ? request.getAnnouncementDateTo() : null,
                pageable
        );

        return PrecedentMapper.toPrecedentResponsePage(precedentPage);
    }

    @Override
    public PrecedentResponse createPrecedent(CreatePrecedentRequest request) {
        validateAdmin(request.getUserId());

        if (request.getPrecedentNumber() == null || request.getPrecedentNumber().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT_NUMBER);
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT_TITLE);
        }
        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT_CONTENT);
        }

        validateDates(request.getApprovalDate(), request.getAnnouncementDate());

        if (precedentRepository.existsByPrecedentNumberAndPrecedentStatusNot(request.getPrecedentNumber().trim(), PrecedentStatus.DELETED)) {
            throw new BusinessException(ErrorCode.DUPLICATE_PRECEDENT_NUMBER);
        }

        Precedent precedent = new Precedent();
        precedent.setPrecedentNumber(request.getPrecedentNumber().trim());
        precedent.setTitle(request.getTitle());
        precedent.setSummary(request.getSummary());
        precedent.setContent(request.getContent());
        precedent.setLegalProvisions(request.getLegalProvisions());
        precedent.setKeywords(request.getKeywords());
        precedent.setCaseReference(request.getCaseReference());
        precedent.setCourtLevel(request.getCourtLevel());
        precedent.setApprovalDate(request.getApprovalDate());
        precedent.setAnnouncementDate(request.getAnnouncementDate());
        precedent.setAnnouncementNumber(request.getAnnouncementNumber());
        precedent.setContentPosition(request.getContentPosition());
        precedent.setLegalAnalysis(request.getLegalAnalysis());
        precedent.setJudgmentContent(request.getJudgmentContent());
        precedent.setPrecedentStatus(PrecedentStatus.DRAFT);

        Precedent savedPrecedent = precedentRepository.save(precedent);
        return PrecedentMapper.toPrecedentResponse(savedPrecedent);
    }

    @Override
    public PrecedentResponse editPrecedent(EditPrecedentRequest request) {
        validateAdmin(request.getUserId());

        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }
        User foundUser = userRepository
                .findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (!foundUser.getRole().equals(UserRole.ADMIN)) {
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }
        if (request.getId() <= 0) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT);
        }
        if (request.getPrecedentNumber() == null || request.getPrecedentNumber().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT_NUMBER);
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT_TITLE);
        }
        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT_CONTENT);
        }

        Precedent precedent = precedentRepository
                .findById(request.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_PRECEDENT));

        // Chỉ cho phép chỉnh sửa khi đang ở trạng thái DRAFT
        if (precedent.getPrecedentStatus() != PrecedentStatus.DRAFT) {
            throw new BusinessException(ErrorCode.ONLY_DRAFT_PRECEDENT_CAN_BE_EDITED);
        }

        validateDates(request.getApprovalDate(), request.getAnnouncementDate());

        if (precedentRepository.existsByPrecedentNumberAndIdNot(request.getPrecedentNumber().trim(), request.getId())) {
            throw new BusinessException(ErrorCode.DUPLICATE_PRECEDENT_NUMBER);
        }

        precedent.setPrecedentNumber(request.getPrecedentNumber());
        precedent.setTitle(request.getTitle());
        precedent.setSummary(request.getSummary());
        precedent.setContent(request.getContent());
        precedent.setLegalProvisions(request.getLegalProvisions());
        precedent.setKeywords(request.getKeywords());
        precedent.setCaseReference(request.getCaseReference());
        precedent.setCourtLevel(request.getCourtLevel());
        precedent.setApprovalDate(request.getApprovalDate());
        precedent.setAnnouncementDate(request.getAnnouncementDate());
        precedent.setAnnouncementNumber(request.getAnnouncementNumber());
        precedent.setContentPosition(request.getContentPosition());
        precedent.setLegalAnalysis(request.getLegalAnalysis());
        precedent.setJudgmentContent(request.getJudgmentContent());

        precedentRepository.save(precedent);
        return PrecedentMapper.toPrecedentResponse(precedent);
    }

    @Override
    public void deletePrecedent(DeletePrecedentRequest request) {
        validateAdmin(request.getUserId());

        if (request.getPrecedentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT);
        }

        Precedent precedent = precedentRepository
                .findById(request.getPrecedentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_PRECEDENT));

        if (precedent.getPrecedentStatus() != PrecedentStatus.DRAFT) {
            throw new BusinessException(ErrorCode.ONLY_DRAFT_PRECEDENT_CAN_BE_DELETED);
        }

        pineconeVectorService.deleteVector(precedentNamespace, precedent.getId().toString());

        precedent.setPrecedentStatus(PrecedentStatus.DELETED);
        precedentRepository.save(precedent);
    }

    @Override
    public void publishPrecedent(PublishPrecedentRequest request) {
        validateAdmin(request.getUserId());

        if (request.getPrecedentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT);
        }

        Precedent precedent = precedentRepository
                .findById(request.getPrecedentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_PRECEDENT));

        // Chỉ cho phép publish khi đang ở trạng thái DRAFT, INVALID không được publish lại nữa (INVALID = DELETED)
        if (precedent.getPrecedentStatus() != PrecedentStatus.DRAFT) {
            throw new BusinessException(ErrorCode.ONLY_DRAFT_PRECEDENT_CAN_BE_PUBLISHED);
        }

        precedent.setPrecedentStatus(PrecedentStatus.VALID);
        precedent.setSyncedToPinecone(false);
        precedentRepository.save(precedent);
        embeddingGenerationService.generatePrecedentEmbeddings();
    }

    @Override
    public void unPublishPrecedent(PublishPrecedentRequest request) {
        validateAdmin(request.getUserId());

        if (request.getPrecedentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRECEDENT);
        }

        Precedent precedent = precedentRepository
                .findById(request.getPrecedentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_PRECEDENT));

        if (precedent.getPrecedentStatus() != PrecedentStatus.VALID) {
            throw new BusinessException(ErrorCode.ONLY_VALID_PRECEDENT_CAN_BE_UNPUBLISHED);
        }

        precedent.setPrecedentStatus(PrecedentStatus.INVALID);
        pineconeVectorService.deleteVector(precedentNamespace, precedent.getId().toString());
        precedentRepository.save(precedent);
    }

    @Override
    public PrecedentStatisticResponse getPrecedentStatistics() {
        List<Object[]> precedentCourtLevelStatistics = precedentRepository.getPrecedentCourtLevelStatistics();
        List<Object[]> precedentStatusStatistics = precedentRepository.getPrecedentStatusStatistics();

        PrecedentStatisticResponse statisticResponse = new PrecedentStatisticResponse(
                0L, 0L, 0L, 0L, 0L, 0L, 0L, 0L
        );

        // xử lý thống kê theo cấp tòa án
        for (Object[] courtLevelStat : precedentCourtLevelStatistics) {
            CourtLevel courtLevel = (CourtLevel) courtLevelStat[0];
            Long count = (Long) courtLevelStat[1];

            if (courtLevel == null) continue;

            switch (courtLevel) {
                case DISTRICT:
                    statisticResponse.setTotalDistrictPrecedents(count);
                    break;
                case PROVINCIAL:
                    statisticResponse.setTotalProvincialPrecedents(count);
                    break;
                case SUPREME:
                    statisticResponse.setTotalSupremePrecedents(count);
                    break;
                default:
                    break;
            }
        }

        Long totalPrecedents = 0L;

        // xử lý thống kê theo trạng thái án lệ
        for (Object[] statusStat : precedentStatusStatistics) {
            PrecedentStatus status = (PrecedentStatus) statusStat[0];
            Long count = (Long) statusStat[1];

            if (status == null) continue;

            switch (status) {
                case DRAFT:
                    statisticResponse.setTotalDraftPrecedents(count);
                    break;
                case VALID:
                    statisticResponse.setTotalValidPrecedents(count);
                    break;
                case DELETED:
                    statisticResponse.setTotalDeletedPrecedents(count);
                    break;
                case INVALID:
                    statisticResponse.setTotalInvalidPrecedents(count);
                    break;
                default:
                    break;
            }

            totalPrecedents += count;
        }

        statisticResponse.setTotalPrecedents(totalPrecedents);

        return statisticResponse;
    }

    private void validateDates(LocalDate approvalDate, LocalDate announcementDate) {
        LocalDate today = LocalDate.now();

        if (approvalDate == null) {
            throw new BusinessException(ErrorCode.EMPTY_APPROVAL_DATE);
        }

        if (announcementDate == null) {
            throw new BusinessException(ErrorCode.EMPTY_ANNOUNCEMENT_DATE);
        }

        if (approvalDate.isAfter(today)) {
            throw new BusinessException(ErrorCode.APPROVAL_DATE_IN_FUTURE);
        }

        if (announcementDate.isAfter(today)) {
            throw new BusinessException(ErrorCode.ANNOUNCEMENT_DATE_IN_FUTURE);
        }

        if (announcementDate.isBefore(approvalDate)) {
            throw new BusinessException(ErrorCode.INVALID_ANNOUNCEMENT_DATE);
        }
    }

    private void validateAdmin(Long userId) {
        if (userId == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }
        User foundUser = userRepository
                .findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (!foundUser.getRole().equals(UserRole.ADMIN)) {
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }
        if (foundUser.getStatus().equals(UserStatus.INACTIVE)) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }
    }
}
