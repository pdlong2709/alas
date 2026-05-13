package com.alas.backend.dto.response.privacyPolicyResponse;

import com.alas.backend.common.enums.PolicyStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class PrivacyPolicyResponse {
    private Long id;
    private String title;
    private String content;
    private String version;
    private LocalDate effectiveFrom;
    private LocalDate expiredTo;
    private String createdBy;
    private String updatedBy;
    private PolicyStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
