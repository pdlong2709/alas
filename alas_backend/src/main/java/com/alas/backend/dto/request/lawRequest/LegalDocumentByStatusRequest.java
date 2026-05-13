package com.alas.backend.dto.request.lawRequest;

import com.alas.backend.common.enums.DocumentStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class LegalDocumentByStatusRequest {
    private DocumentStatus status;
    private int page;
    private int size;
}
