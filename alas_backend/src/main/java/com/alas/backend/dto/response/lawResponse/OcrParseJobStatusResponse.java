package com.alas.backend.dto.response.lawResponse;

import com.alas.backend.common.enums.OcrJobStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OcrParseJobStatusResponse {
    private Long id;
    private OcrJobStatus status;
    private Integer progress;
    private Integer totalPages;
    private Integer processedPages;
    private String errorMessage;
    private LocalDateTime startedAt;
    private LocalDateTime finishedAt;
    private LocalDateTime updatedAt;
}
