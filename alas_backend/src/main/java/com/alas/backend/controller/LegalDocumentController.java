package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.lawRequest.*;
import com.alas.backend.dto.request.sectionRequest.EditLegalSectionRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.LegalDocumentResponse;
import com.alas.backend.dto.response.sectionResponse.SectionByChapterResponse;
import com.alas.backend.service.core.DocumentParserService;
import com.alas.backend.service.core.LegalDocumentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/alas/legalDocument")
@RequiredArgsConstructor
public class LegalDocumentController {
    private final LegalDocumentService legalDocumentService;

    @PostMapping("/detail/status")
    public ApiResponse<LawByStatusResponse.DocumentInfo> getDetailLegalDocumentByStatus(@Valid @RequestBody LawByStatusRequest request){
        return ApiResponse.success(MessageCode.GET_LAW_BY_STATUS_SUCCESS.getMessage(), legalDocumentService.getLawByStatus(request));
    }

    @PostMapping("/status")
    public ApiResponse<Page<LegalDocumentResponse>> findAllLegalDocumentByStatus(@Valid @RequestBody LegalDocumentByStatusRequest legalDocumentByStatusRequest){
        return ApiResponse.success(MessageCode.GET_ALL_LEGAL_VALID_SUCCESS.getMessage(), legalDocumentService.findAllByStatus(legalDocumentByStatusRequest));
    }

    @PostMapping("/all")
    public ApiResponse<List<LegalDocumentResponse>> findAllLegalDocumentNoPage(@Valid @RequestBody LegalDocumentNoPageRequest legalDocumentNoPageRequest){
        return ApiResponse.success(MessageCode.GET_ALL_LEGAL_DOCUMENT_SUCCESS.getMessage(), legalDocumentService.findAllByStatusNoPage(legalDocumentNoPageRequest));
    }

    @PostMapping("/filter")
    public ApiResponse<Page<LegalDocumentResponse>> filterLegalDocument(@Valid @RequestBody FilterLegalDocumentRequest filterLegalDocumentRequest){
        return ApiResponse.success(MessageCode.FILTER_LEGAL_DOCUMENT_SUCCESS.getMessage(), legalDocumentService.filterLegalDocument(filterLegalDocumentRequest));
    }
}
