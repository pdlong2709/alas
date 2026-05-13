package com.alas.backend.mapper;

import com.alas.backend.dto.response.lawResponse.OcrParseJobCreatedResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobStatusResponse;
import com.alas.backend.model.OcrParseJob;

public class OcrParseJobMapper {

    private OcrParseJobMapper() {
    }

    public static OcrParseJobCreatedResponse toCreatedResponse(OcrParseJob job) {
        if (job == null) {
            return null;
        }
        return new OcrParseJobCreatedResponse(job.getId(), job.getStatus());
    }

    public static OcrParseJobStatusResponse toStatusResponse(OcrParseJob job) {
        if (job == null) {
            return null;
        }
        return new OcrParseJobStatusResponse(
                job.getId(),
                job.getStatus(),
                job.getProgress(),
                job.getTotalPages(),
                job.getProcessedPages(),
                job.getErrorMessage(),
                job.getStartedAt(),
                job.getFinishedAt(),
                job.getUpdatedAt()
        );
    }
}
