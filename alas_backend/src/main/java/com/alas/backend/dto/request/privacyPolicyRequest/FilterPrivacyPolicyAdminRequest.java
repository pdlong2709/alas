package com.alas.backend.dto.request.privacyPolicyRequest;

import com.alas.backend.common.enums.PolicyStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class FilterPrivacyPolicyAdminRequest {
    private String title;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private PolicyStatus policyStatus;
    private String version;
    private String createdBy;
    private String updatedBy;
    private int page;
    private int size;
}
