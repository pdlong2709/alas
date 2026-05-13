package com.alas.backend.service.core;

import com.alas.backend.dto.request.lawRequest.DocumentElement;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface DocumentParserService {

    @FunctionalInterface
    interface PageProgressListener {
        void onPageProgress(int processedPages, int totalPages);
    }

    LawByStatusResponse.DocumentInfo parseToTree(MultipartFile file);

    LawByStatusResponse.DocumentInfo parseToTree(MultipartFile file, PageProgressListener progressListener);
}
