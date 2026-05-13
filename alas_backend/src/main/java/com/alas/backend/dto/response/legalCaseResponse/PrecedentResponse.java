package com.alas.backend.dto.response.legalCaseResponse;

import com.alas.backend.common.enums.CourtLevel;
import com.alas.backend.common.enums.PrecedentStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class PrecedentResponse {
    private long id;
    private String precedentNumber;
    private String title;
    private String summary;
    private String content;
    private String legalProvisions;
    private String keywords;
    private String caseReference;
    private CourtLevel courtLevel;
    private LocalDate approvalDate;
    private LocalDate announcementDate;
    private String announcementNumber;
    private String contentPosition;
    private String legalAnalysis;
    private String judgmentContent;
    private PrecedentStatus precedentStatus;
}
