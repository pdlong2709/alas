package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.PolicyStatus;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.dto.request.termOfServiceRequest.*;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServicePagingResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceStatisticResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.TermOfServiceMapper;
import com.alas.backend.model.TermsOfService;
import com.alas.backend.model.User;
import com.alas.backend.repository.TermOfServiceRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.TermOfServiceService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static com.alas.backend.utils.Validator.isBlank;

@Service
@Transactional
@RequiredArgsConstructor
public class TermOfServiceServiceImpl implements TermOfServiceService {
    private final TermOfServiceRepository termOfServiceRepository;
    private final UserRepository userRepository;

    @Override
    public List<TermOfServiceResponse> findTermOfServicesByStatus(TermOfServiceByStatusRequest termOfServiceByStatusRequest) {
        List<TermsOfService> termOfServiceResponseList = termOfServiceRepository.findAllByStatus(termOfServiceByStatusRequest.getStatus());

        if (termOfServiceResponseList == null || termOfServiceResponseList.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE);
        }

        return TermOfServiceMapper.toTermOfServiceResponseList(termOfServiceResponseList);
    }

    @Override
    public List<TermOfServiceResponse> filterTermOfServices(FilterTermOfServiceRequest filterTermOfServiceRequest) {
        List<TermsOfService> termsOfServices = termOfServiceRepository.filterTermOfServices(
                filterTermOfServiceRequest.getTitle(),
                filterTermOfServiceRequest.getEffectiveFrom(),
                filterTermOfServiceRequest.getEffectiveTo(),
                filterTermOfServiceRequest.getPolicyStatus(),
                filterTermOfServiceRequest.getVersion(),
                filterTermOfServiceRequest.getCreatedBy(),
                filterTermOfServiceRequest.getUpdatedBy()
        );

        if (termsOfServices == null || termsOfServices.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE);
        }

        return TermOfServiceMapper.toTermOfServiceResponseList(termsOfServices);
    }

    @Override
    public Page<TermOfServicePagingResponse> filterTermOfServicesAdmin(FilterTermOfServiceAdminRequest filterTermOfServiceRequest) {
        Pageable pageable = PageRequest.of(
                filterTermOfServiceRequest.getPage(),
                filterTermOfServiceRequest.getSize(),
                Sort.by("version").descending()
        );

        Page<TermsOfService> termsOfServices = termOfServiceRepository.filterTermOfServicesPaging(
                filterTermOfServiceRequest.getTitle(),
                filterTermOfServiceRequest.getEffectiveFrom(),
                filterTermOfServiceRequest.getEffectiveTo(),
                filterTermOfServiceRequest.getPolicyStatus(),
                filterTermOfServiceRequest.getVersion(),
                filterTermOfServiceRequest.getCreatedBy(),
                filterTermOfServiceRequest.getUpdatedBy(),
                pageable
        );

        if (termsOfServices == null || termsOfServices.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE);
        }

        return termsOfServices.map(TermOfServiceMapper::toTermOfServicePagingResponse);
    }

    @Override
    public TermOfServiceResponse getTermOfServiceDetail(Long termOfServiceId) {

        if (termOfServiceId == null || termOfServiceId <= 0) {
            throw new BusinessException(ErrorCode.INVALID_TERM_OF_SERVICE_ID);
        }

        TermsOfService termsOfService = termOfServiceRepository.findById(termOfServiceId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE));

        return TermOfServiceMapper.toTermOfServiceResponse(termsOfService);
    }

    @Override
    public TermOfServiceResponse createTermOfService(CreateTermOfServiceRequest request, Long adminId) {
        // validate input
        if (isBlank(request.getTitle())) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_TITLE);
        }
        if (isBlank(request.getContent())) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_CONTENT);
        }
        if (isBlank(request.getVersion())) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_VERSION);
        }
        if (termOfServiceRepository.existsByVersionAndStatusNotIn(request.getVersion().trim(), List.of(PolicyStatus.DRAFT, PolicyStatus.DELETED))) {
            throw new BusinessException(ErrorCode.DUPLICATE_TERM_OF_SERVICE_VERSION);
        }

        User user = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getRole() != UserRole.ADMIN) {
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }

        TermsOfService termsOfService = new TermsOfService();
        termsOfService.setTitle(request.getTitle());
        termsOfService.setContent(request.getContent());
        termsOfService.setVersion(request.getVersion().trim());
        termsOfService.setEffectiveFrom(LocalDate.now());
        termsOfService.setStatus(PolicyStatus.DRAFT);
        termsOfService.setCreatedBy(user);
        termsOfService.setUpdatedBy(user);

        TermsOfService saved = termOfServiceRepository.save(termsOfService);
        return TermOfServiceMapper.toTermOfServiceResponse(saved);
    }

    @Override
    public TermOfServiceResponse editTermOfService(EditTermOfServiceRequest request, Long adminId) {
        // validate input
        if (request.getTermOfServiceId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_ID);
        }
        if (isBlank(request.getTitle())) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_TITLE);
        }
        if (isBlank(request.getContent())) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_CONTENT);
        }
        if (isBlank(request.getVersion())) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_VERSION);
        }

        TermsOfService termsOfService = termOfServiceRepository.findById(request.getTermOfServiceId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE));

        // chỉ cho sửa bản DRAFT
        if (termsOfService.getStatus() != PolicyStatus.DRAFT) {
            throw new BusinessException(ErrorCode.TERM_OF_SERVICE_NOT_DRAFT);
        }

        // check trùng version với bản khác
        if (termOfServiceRepository.existsByVersionAndIdNotAndStatusNotIn(request.getVersion().trim(), termsOfService.getId(),  List.of(PolicyStatus.DRAFT, PolicyStatus.DELETED))) {
            throw new BusinessException(ErrorCode.DUPLICATE_TERM_OF_SERVICE_VERSION);
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (admin.getRole() != UserRole.ADMIN) {
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }

        termsOfService.setTitle(request.getTitle());
        termsOfService.setContent(request.getContent());
        termsOfService.setVersion(request.getVersion().trim());
        termsOfService.setUpdatedBy(admin);

        TermsOfService saved = termOfServiceRepository.save(termsOfService);
        return TermOfServiceMapper.toTermOfServiceResponse(saved);
    }

    @Override
    public void deleteTermOfService(DeleteTermOfServiceRequest request) {
        if (request.getTermOfServiceId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_ID);
        }

        TermsOfService termsOfService = termOfServiceRepository.findById(request.getTermOfServiceId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE));

        // chỉ cho xóa bản DRAFT
        if (termsOfService.getStatus() != PolicyStatus.DRAFT) {
            throw new BusinessException(ErrorCode.TERM_OF_SERVICE_DELETE_NOT_DRAFT);
        }

        termsOfService.setStatus(PolicyStatus.DELETED);
        termOfServiceRepository.save(termsOfService);
    }

    @Override
    public TermOfServiceResponse publishTermOfService(PublishTermOfServiceRequest request) {
        if (request.getTermOfServiceId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_TERM_OF_SERVICE_ID);
        }

        // 1. Tìm bản DRAFT cần publish
        TermsOfService draftTermOfService = termOfServiceRepository.findById(request.getTermOfServiceId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_TERM_OF_SERVICE));

        if (draftTermOfService.getStatus() != PolicyStatus.DRAFT) {
            throw new BusinessException(ErrorCode.TERM_OF_SERVICE_PUBLISH_NOT_DRAFT);
        }

        // 2. Tìm bản ACTIVE hiện tại (nếu có) thì chuyển thành EXPIRED
        Optional<TermsOfService> currentActive = termOfServiceRepository.findByStatus(PolicyStatus.ACTIVE);
        currentActive.ifPresent(activeTermOfService -> {
            activeTermOfService.setStatus(PolicyStatus.EXPIRED);
            activeTermOfService.setExpiredTo(LocalDate.now());
            termOfServiceRepository.save(activeTermOfService);
        });

        // 3. Chuyển bản DRAFT thành ACTIVE, cập nhật ngày hiệu lực = ngày publish
        draftTermOfService.setStatus(PolicyStatus.ACTIVE);
        draftTermOfService.setEffectiveFrom(LocalDate.now());
        TermsOfService saved = termOfServiceRepository.save(draftTermOfService);
        return TermOfServiceMapper.toTermOfServiceResponse(saved);
    }

    @Override
    public TermOfServiceStatisticResponse getTermOfServiceStatistics() {
        Object[] stats = (Object[]) termOfServiceRepository.getTermOfServiceStatistics();

        // không throw exception nếu không có bản nào, chỉ trả về số liệu 0 và activeVersion = null
        Optional<TermsOfService> activeTerm = termOfServiceRepository.findByStatus(PolicyStatus.ACTIVE);

        TermOfServiceStatisticResponse response = new TermOfServiceStatisticResponse();
        response.setActiveVersion(activeTerm.map(TermsOfService::getVersion).orElse(null));
        response.setActiveEffectiveFrom(activeTerm.map(TermsOfService::getEffectiveFrom).orElse(null));
        response.setTotalTermsOfService(stats[0] != null ? ((Number) stats[0]).longValue() : 0L);
        response.setTotalDraftTermsOfService(stats[1] != null ? ((Number) stats[1]).longValue() : 0L);
        response.setTotalExpiredTermsOfService(stats[2] != null ? ((Number) stats[2]).longValue() : 0L);
        response.setTotalDeletedTermsOfService(stats[3] != null ? ((Number) stats[3]).longValue() : 0L);

        return response;
    }

}
