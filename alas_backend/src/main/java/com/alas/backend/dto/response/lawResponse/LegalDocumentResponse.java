package com.alas.backend.dto.response.lawResponse;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.DocumentType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class LegalDocumentResponse {
    private long id;
    private String documentCode;
    private DocumentType documentType;
    private String title;
    private String  issuingBody;
    private LocalDate issueDate;
    private LocalDate effectiveDate;
    private LocalDate expireDate;
    private String gazetteNumber;
    private DocumentStatus documentStatus;
    private String sourceUrl;
}
