package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.PolicyStatus;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.dto.request.privacyPolicyRequest.*;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyPagingResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyStatisticResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.PrivacyPolicyMapper;
import com.alas.backend.model.PrivacyPolicy;
import com.alas.backend.model.User;
import com.alas.backend.repository.PrivacyPolicyRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.PrivacyPolicyService;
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

@Service
@Transactional
@RequiredArgsConstructor
public class PrivacyPolicyServiceImpl implements PrivacyPolicyService {
    private final PrivacyPolicyRepository privacyPolicyRepository;
    private final UserRepository userRepository;

    @Override
    public List<PrivacyPolicyResponse> findPrivacyPoliciesByStatus(PrivacyPolicyByStatusRequest privacyPolicyByStatusRequest) {
        List<PrivacyPolicy> privacyPolicies = privacyPolicyRepository.findPrivacyPoliciesByStatus(privacyPolicyByStatusRequest.getStatus());
        if(privacyPolicies == null){
            throw new BusinessException(ErrorCode.EMPTY_PRIVACYPOLICY);
        }
        return PrivacyPolicyMapper.toPrivacyPolicyResponseList(privacyPolicies);
    }

    @Override
    public List<PrivacyPolicyResponse> filterPrivacyPolicies(FilterPrivacyPolicyRequest filterPrivacyPolicyRequest) {
        List<PrivacyPolicy> privacyPolicies = privacyPolicyRepository.filterPolicies(
                filterPrivacyPolicyRequest.getTitle(),
                filterPrivacyPolicyRequest.getEffectiveFrom(),
                filterPrivacyPolicyRequest.getEffectiveTo(),
                filterPrivacyPolicyRequest.getPolicyStatus(),
                filterPrivacyPolicyRequest.getVersion(),
                filterPrivacyPolicyRequest.getCreatedBy(),
                filterPrivacyPolicyRequest.getUpdatedBy()
        );
        if(privacyPolicies == null || privacyPolicies.isEmpty()){
            throw new BusinessException(ErrorCode.EMPTY_PRIVACYPOLICY);
        }
        return PrivacyPolicyMapper.toPrivacyPolicyResponseList(privacyPolicies);
    }

    @Override
    public Page<PrivacyPolicyPagingResponse> filterPrivacyPoliciesAdmin(FilterPrivacyPolicyAdminRequest filterPrivacyPolicyRequest) {
        Pageable pageable = PageRequest.of(
                filterPrivacyPolicyRequest.getPage(),
                filterPrivacyPolicyRequest.getSize(),
                Sort.by("version").descending()
        );

        Page<PrivacyPolicy> privacyPolicies = privacyPolicyRepository.filterPoliciesPaging(
                filterPrivacyPolicyRequest.getTitle(),
                filterPrivacyPolicyRequest.getEffectiveFrom(),
                filterPrivacyPolicyRequest.getEffectiveTo(),
                filterPrivacyPolicyRequest.getPolicyStatus(),
                filterPrivacyPolicyRequest.getVersion(),
                filterPrivacyPolicyRequest.getCreatedBy(),
                filterPrivacyPolicyRequest.getUpdatedBy(),
                pageable
        );
        if(privacyPolicies == null || privacyPolicies.isEmpty()){
            throw new BusinessException(ErrorCode.EMPTY_PRIVACYPOLICY);
        }
        return PrivacyPolicyMapper.toPrivacyPolicyResponsePage(privacyPolicies);
    }

    @Override
    public PrivacyPolicyResponse getPrivacyPolicyDetail(Long privacyPolicyId) {

        if (privacyPolicyId == null || privacyPolicyId <= 0) {
            throw new BusinessException(ErrorCode.INVALID_PRIVACY_POLICY_ID);
        }
        PrivacyPolicy policy = privacyPolicyRepository.findById(privacyPolicyId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_PRIVACY_POLICY));
        return PrivacyPolicyMapper.toPrivacyPolicyResponse(policy);
    }

    @Override
    public PrivacyPolicyResponse createPrivacyPolicy(CreatePrivacyPolicyRequest request, Long adminId) {
        // validate input
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_TITLE);
        }
        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_CONTENT);
        }
        if (request.getVersion() == null || request.getVersion().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_VERSION);
        }
        if (privacyPolicyRepository.existsByVersionAndStatusNotIn(request.getVersion().trim(), List.of(PolicyStatus.DRAFT, PolicyStatus.DELETED))) {
            throw new BusinessException(ErrorCode.DUPLICATE_PRIVACY_POLICY_VERSION);
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(admin.getRole() != UserRole.ADMIN){
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }

        PrivacyPolicy policy = new PrivacyPolicy();
        policy.setTitle(request.getTitle());
        policy.setContent(request.getContent());
        policy.setVersion(request.getVersion().trim());
        policy.setEffectiveFrom(LocalDate.now());
        policy.setStatus(PolicyStatus.DRAFT); // mặc định là DRAFT khi tạo mới
        policy.setCreatedBy(admin);
        policy.setUpdatedBy(admin);

        PrivacyPolicy saved = privacyPolicyRepository.save(policy);
        return PrivacyPolicyMapper.toPrivacyPolicyResponse(saved);
    }

    @Override
    public PrivacyPolicyResponse editPrivacyPolicy(EditPrivacyPolicyRequest request, Long adminId) {
        // validate input
        if (request.getPrivacyPolicyId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_ID);
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_TITLE);
        }
        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_CONTENT);
        }
        if (request.getVersion() == null || request.getVersion().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_VERSION);
        }

        PrivacyPolicy policy = privacyPolicyRepository.findById(request.getPrivacyPolicyId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_PRIVACY_POLICY));

        // chỉ cho sửa bản DRAFT
        if (policy.getStatus() != PolicyStatus.DRAFT) {
            throw new BusinessException(ErrorCode.PRIVACY_POLICY_NOT_DRAFT);
        }

        // check trùng version với bản khác
        if (privacyPolicyRepository.existsByVersionAndIdNotAndStatusNotIn(request.getVersion().trim(), policy.getId(), List.of(PolicyStatus.DRAFT, PolicyStatus.DELETED))) {
            throw new BusinessException(ErrorCode.DUPLICATE_PRIVACY_POLICY_VERSION);
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(admin.getRole() != UserRole.ADMIN){
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }

        policy.setTitle(request.getTitle());
        policy.setContent(request.getContent());
        policy.setVersion(request.getVersion().trim());
        policy.setUpdatedBy(admin);

        PrivacyPolicy saved = privacyPolicyRepository.save(policy);
        return PrivacyPolicyMapper.toPrivacyPolicyResponse(saved);
    }


    // nếu db bị lỗi thì dùng ALTER TABLE privacy_policies
    //    MODIFY COLUMN status ENUM('DRAFT', 'ACTIVE', 'EXPIRED', 'DELETED') NOT NULL;
    @Override
    public void deletePrivacyPolicy(DeletePrivacyPolicyRequest request) {
        if (request.getPrivacyPolicyId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_ID);
        }

        PrivacyPolicy policy = privacyPolicyRepository.findById(request.getPrivacyPolicyId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_PRIVACY_POLICY));

        // chỉ cho xóa bản DRAFT
        if (policy.getStatus() != PolicyStatus.DRAFT) {
            throw new BusinessException(ErrorCode.PRIVACY_POLICY_DELETE_NOT_DRAFT);
        }

        policy.setStatus(PolicyStatus.DELETED);
        privacyPolicyRepository.save(policy);
    }

    @Override
    public PrivacyPolicyResponse publishPrivacyPolicy(PublishPrivacyPolicyRequest request) {
        if (request.getPrivacyPolicyId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_PRIVACY_POLICY_ID);
        }

        // 1. Tìm bản DRAFT cần publish
        PrivacyPolicy draftPolicy = privacyPolicyRepository.findById(request.getPrivacyPolicyId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_PRIVACY_POLICY));

        if (draftPolicy.getStatus() != PolicyStatus.DRAFT) {
            throw new BusinessException(ErrorCode.PRIVACY_POLICY_PUBLISH_NOT_DRAFT);
        }

        // 2. Tìm bản ACTIVE hiện tại (nếu có) thì chuyển thành EXPIRED
        Optional<PrivacyPolicy> currentActive = privacyPolicyRepository.findByStatus(PolicyStatus.ACTIVE);
        currentActive.ifPresent(activePolicy -> {
            activePolicy.setStatus(PolicyStatus.EXPIRED);
            activePolicy.setExpiredTo(LocalDate.now());
            privacyPolicyRepository.save(activePolicy);
        });

        // 3. Chuyển bản DRAFT thành ACTIVE, cập nhật ngày hiệu lực = ngày publish
        draftPolicy.setStatus(PolicyStatus.ACTIVE);
        draftPolicy.setEffectiveFrom(LocalDate.now());
        PrivacyPolicy saved = privacyPolicyRepository.save(draftPolicy);
        return PrivacyPolicyMapper.toPrivacyPolicyResponse(saved);
    }

    @Override
    public PrivacyPolicyStatisticResponse getPrivacyPolicyStatistics() {
        Object[] stats = (Object[]) privacyPolicyRepository.getPrivacyPolicyStatistics();
        Optional<PrivacyPolicy> activePolicy = privacyPolicyRepository.findByStatus(PolicyStatus.ACTIVE);

        PrivacyPolicyStatisticResponse response = new PrivacyPolicyStatisticResponse();
        response.setActiveVersion(activePolicy.map(PrivacyPolicy::getVersion).orElse(null));
        response.setActiveEffectiveFrom(activePolicy.map(PrivacyPolicy::getEffectiveFrom).orElse(null));
        response.setTotalPolicies(stats[0] != null ? ((Number) stats[0]).longValue() : 0L);
        response.setTotalDraftPolicies(stats[1] != null ? ((Number) stats[1]).longValue() : 0L);
        response.setTotalExpiredPolicies(stats[2] != null ? ((Number) stats[2]).longValue() : 0L);
        response.setTotalDeletedPolicies(stats[3] != null ? ((Number) stats[3]).longValue() : 0L);

        return response;
    }
}
