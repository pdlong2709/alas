package com.alas.backend.dto.response.termOfServiceResponse;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class TermOfServiceStatisticResponse {
    private String activeVersion;
    private LocalDate activeEffectiveFrom;
    private Long totalTermsOfService;
    private Long totalDraftTermsOfService;
    private Long totalExpiredTermsOfService;
    private Long totalDeletedTermsOfService;
}

