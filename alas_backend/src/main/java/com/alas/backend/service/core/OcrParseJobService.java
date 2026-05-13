package com.alas.backend.service.core;

import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobCreatedResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobStatusResponse;
import org.springframework.web.multipart.MultipartFile;

public interface OcrParseJobService {
    OcrParseJobCreatedResponse createJob(MultipartFile file, Long userId);

    OcrParseJobStatusResponse getJobStatus(Long id, Long userId);

    LawByStatusResponse.DocumentInfo getJobResult(Long id, Long userId);

    void cancelJob(Long id, Long userId);
}
