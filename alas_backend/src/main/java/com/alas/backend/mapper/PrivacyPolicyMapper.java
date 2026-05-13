package com.alas.backend.mapper;

import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyPagingResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyResponse;
import com.alas.backend.model.PrivacyPolicy;
import org.springframework.data.domain.Page;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class PrivacyPolicyMapper {
    public static PrivacyPolicyResponse toPrivacyPolicyResponse(PrivacyPolicy privacyPolicy) {
        PrivacyPolicyResponse privacyPolicyResponse = new PrivacyPolicyResponse();

        privacyPolicyResponse.setId(privacyPolicy.getId());
        privacyPolicyResponse.setTitle(privacyPolicy.getTitle());
        privacyPolicyResponse.setContent(privacyPolicy.getContent());
        privacyPolicyResponse.setVersion(privacyPolicy.getVersion());
        privacyPolicyResponse.setEffectiveFrom(privacyPolicy.getEffectiveFrom());
        privacyPolicyResponse.setExpiredTo(privacyPolicy.getExpiredTo());
        privacyPolicyResponse.setCreatedBy(privacyPolicy.getCreatedBy().getFullName());
        privacyPolicyResponse.setUpdatedBy(privacyPolicy.getUpdatedBy().getFullName());
        privacyPolicyResponse.setStatus(privacyPolicy.getStatus());
        privacyPolicyResponse.setCreatedAt(privacyPolicy.getCreatedAt());
        privacyPolicyResponse.setUpdatedAt(privacyPolicy.getUpdatedAt());

        return privacyPolicyResponse;
    }

    public static List<PrivacyPolicyResponse> toPrivacyPolicyResponseList(List<PrivacyPolicy> privacyPolicies) {

        return privacyPolicies.stream()
                .map(PrivacyPolicyMapper::toPrivacyPolicyResponse)
                .collect(Collectors.toList());
    }

    public static PrivacyPolicyPagingResponse toPrivacyPolicyPagingResponse(PrivacyPolicy privacyPolicy) {
        PrivacyPolicyPagingResponse privacyPolicyResponse = new PrivacyPolicyPagingResponse();

        privacyPolicyResponse.setId(privacyPolicy.getId());
        privacyPolicyResponse.setTitle(privacyPolicy.getTitle());
        privacyPolicyResponse.setVersion(privacyPolicy.getVersion());
        privacyPolicyResponse.setEffectiveFrom(privacyPolicy.getEffectiveFrom());
        privacyPolicyResponse.setExpiredTo(privacyPolicy.getExpiredTo());
        privacyPolicyResponse.setCreatedBy(privacyPolicy.getCreatedBy().getFullName());
        privacyPolicyResponse.setUpdatedBy(privacyPolicy.getUpdatedBy().getFullName());
        privacyPolicyResponse.setStatus(privacyPolicy.getStatus());
        privacyPolicyResponse.setCreatedAt(privacyPolicy.getCreatedAt());
        privacyPolicyResponse.setUpdatedAt(privacyPolicy.getUpdatedAt());

        return privacyPolicyResponse;
    }

    public static Page<PrivacyPolicyPagingResponse> toPrivacyPolicyResponsePage(Page<PrivacyPolicy> page) {
        return page.map(PrivacyPolicyMapper::toPrivacyPolicyPagingResponse);
    }
}
