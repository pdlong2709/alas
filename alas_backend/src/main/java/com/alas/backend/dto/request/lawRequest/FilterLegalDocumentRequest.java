package com.alas.backend.dto.request.lawRequest;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.DocumentType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class FilterLegalDocumentRequest {
    private String documentCode;
    private DocumentType documentType;
    private LocalDate effectiveDate;
    private LocalDate expiredDate;
    private LocalDate issueDate;
    private String issuingBody;
    private DocumentStatus documentStatus;
    private String title;
    private int page;
    private int size;
}
