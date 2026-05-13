package com.alas.backend.service.core;

import com.alas.backend.dto.request.privacyPolicyRequest.*;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyPagingResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyStatisticResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface PrivacyPolicyService {
    List<PrivacyPolicyResponse> findPrivacyPoliciesByStatus(PrivacyPolicyByStatusRequest privacyPolicyByStatusRequest);
    List<PrivacyPolicyResponse> filterPrivacyPolicies(FilterPrivacyPolicyRequest filterPrivacyPolicyRequest);
    PrivacyPolicyResponse createPrivacyPolicy(CreatePrivacyPolicyRequest request, Long adminId);
    PrivacyPolicyResponse editPrivacyPolicy(EditPrivacyPolicyRequest request, Long adminId);
    void deletePrivacyPolicy(DeletePrivacyPolicyRequest request);
    PrivacyPolicyResponse publishPrivacyPolicy(PublishPrivacyPolicyRequest request);
    Page<PrivacyPolicyPagingResponse> filterPrivacyPoliciesAdmin(FilterPrivacyPolicyAdminRequest filterPrivacyPolicyRequest);
    PrivacyPolicyStatisticResponse getPrivacyPolicyStatistics();
    PrivacyPolicyResponse getPrivacyPolicyDetail(Long privacyPolicyId);
}
