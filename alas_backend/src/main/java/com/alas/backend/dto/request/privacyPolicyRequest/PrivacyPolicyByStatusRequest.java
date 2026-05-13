package com.alas.backend.dto.request.privacyPolicyRequest;

import com.alas.backend.common.enums.PolicyStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class PrivacyPolicyByStatusRequest {
    private PolicyStatus status;
}
