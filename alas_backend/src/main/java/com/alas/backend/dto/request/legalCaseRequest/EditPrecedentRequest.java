package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.CourtLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditPrecedentRequest {
    private long id;
    private Long userId;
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
}
