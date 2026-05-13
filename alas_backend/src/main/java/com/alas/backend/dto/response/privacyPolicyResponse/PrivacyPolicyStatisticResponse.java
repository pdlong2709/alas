package com.alas.backend.dto.response.privacyPolicyResponse;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class PrivacyPolicyStatisticResponse {
    private String activeVersion;
    private LocalDate activeEffectiveFrom;
    private Long totalPolicies;
    private Long totalDraftPolicies;
    private Long totalExpiredPolicies;
    private Long totalDeletedPolicies;
}

