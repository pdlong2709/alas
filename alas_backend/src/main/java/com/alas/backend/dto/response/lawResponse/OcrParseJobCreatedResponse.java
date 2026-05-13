package com.alas.backend.dto.response.lawResponse;

import com.alas.backend.common.enums.OcrJobStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OcrParseJobCreatedResponse {
    private Long id;
    private OcrJobStatus status;
}
