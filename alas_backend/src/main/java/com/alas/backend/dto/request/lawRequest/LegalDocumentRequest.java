package com.alas.backend.dto.request.lawRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class LegalDocumentRequest {
    private int page;
    private int size;
}
