package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.CourtLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class FilterPrecedentAdminRequest {
    private String searchTerm;
    private CourtLevel courtLevel;
    private LocalDate approvalDateFrom;
    private LocalDate approvalDateTo;
    private LocalDate announcementDateFrom;
    private LocalDate announcementDateTo;
    private int page;
    private int size;
}
