package com.alas.backend.dto.response.legalCaseResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class PrecedentStatisticResponse {
    private Long totalPrecedents;
    private Long totalDraftPrecedents;
    private Long totalInvalidPrecedents;
    private Long totalDeletedPrecedents;
    private Long totalValidPrecedents;
    private Long totalDistrictPrecedents;
    private Long totalProvincialPrecedents;
    private Long totalSupremePrecedents;
}
