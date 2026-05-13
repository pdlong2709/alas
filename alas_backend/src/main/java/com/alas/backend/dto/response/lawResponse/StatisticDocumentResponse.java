package com.alas.backend.dto.response.lawResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class StatisticDocumentResponse {
    private Long total;
    private Long draftDocument;
    private Long validDocument;
    private Long inValidDocument;
}
