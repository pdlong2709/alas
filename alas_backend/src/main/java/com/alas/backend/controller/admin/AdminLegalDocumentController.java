package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.lawRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.LegalDocumentResponse;
import com.alas.backend.dto.response.lawResponse.StatisticDocumentResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobCreatedResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobStatusResponse;
import com.alas.backend.service.core.DocumentParserService;
import com.alas.backend.service.core.LegalDocumentService;
import com.alas.backend.service.core.OcrParseJobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/admin/legalDocuments")
public class AdminLegalDocumentController {
    private final LegalDocumentService legalDocumentService;
    private final DocumentParserService documentParserService;
    private final OcrParseJobService ocrParseJobService;

    @PostMapping(value = "/parse-tree", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<LawByStatusResponse.DocumentInfo> parseFileToTree(@RequestPart("file") MultipartFile file) {
        return ApiResponse.success(
                MessageCode.PARSE_LEGAL_DOCUMENT_TREE_SUCCESS.getMessage(),
                documentParserService.parseToTree(file)
        );
    }

    @PostMapping("/createDocument")
    public ApiResponse<LawByStatusResponse.DocumentInfo> saveDocument(@RequestBody CreateDocumentRequest request) {
        LawByStatusResponse.DocumentInfo response = legalDocumentService.saveDocument(request);
        return ApiResponse.success(MessageCode.CREATE_NEW_DOCUMENT_SUCCESS.getMessage(), response);
    }

    @PostMapping("/statisticDocument")
    public ApiResponse<StatisticDocumentResponse> statisticDocument(@RequestBody StatisticDocumentRequest request) {
        return ApiResponse.success(MessageCode.STATISTIC_DOCUMENT_SUCCESS.getMessage(), legalDocumentService.statisticDocument(request));
    }

    @PostMapping("/all")
    public ApiResponse<Page<LegalDocumentResponse>> findAllLegalDocument(@Valid @RequestBody LegalDocumentRequest legalDocumentRequest){
        return ApiResponse.success(MessageCode.GET_ALL_LEGAL_VALID_SUCCESS.getMessage(), legalDocumentService.findAllLegalDocument(legalDocumentRequest));
    }

    @PostMapping("/allValidDocuments")
    public ApiResponse<Page<LegalDocumentResponse>> findAllValidLegalDocument(@Valid @RequestBody LegalDocumentRequest legalDocumentRequest){
        return ApiResponse.success(MessageCode.GET_ALL_LEGAL_VALID_SUCCESS.getMessage(), legalDocumentService.findAllValidLegalDocument(legalDocumentRequest));
    }

    @PostMapping("/validDocument")
    public ApiResponse<?> validDocument(@RequestBody ValidDocumentRequest validDocumentRequest) {
        legalDocumentService.validOrInValidDocument(validDocumentRequest);
        return ApiResponse.success(MessageCode.VALID_DOCUMENT_SUCCESS.getMessage(), null);
    }

    @PostMapping("/edit")
    public ApiResponse<LegalDocumentResponse> editLegalDocument(@Valid @RequestBody EditDocumentRequest editDocumentRequest) {
        return ApiResponse.success(MessageCode.EDIT_LEGAL_DOCUMENT_SUCCESS.getMessage(), legalDocumentService.editLegalDocument(editDocumentRequest));
    }

//    @PostMapping("/edit")
//    public ApiResponse<?> editDocument(@RequestBody ValidDocumentRequest validDocumentRequest) {
//        legalDocumentService.validDocument(validDocumentRequest);
//        return ApiResponse.success(MessageCode.VALID_DOCUMENT_SUCCESS.getMessage(), null);
//    }

    @PostMapping(value = "/parse-tree/async", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<OcrParseJobCreatedResponse> createAsyncParseJob(
            @RequestPart("file") MultipartFile file,
            Authentication authentication) {
        Long userId = Long.parseLong(authentication.getName());
        return ApiResponse.success(
                MessageCode.CREATE_OCR_JOB_SUCCESS.getMessage(),
                ocrParseJobService.createJob(file, userId)
        );
    }

    @GetMapping("/parse-tree/jobs/{id}")
    public ApiResponse<OcrParseJobStatusResponse> getAsyncParseJobStatus(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = Long.parseLong(authentication.getName());
        return ApiResponse.success(
                MessageCode.GET_OCR_JOB_STATUS_SUCCESS.getMessage(),
                ocrParseJobService.getJobStatus(id, userId)
        );
    }

    @GetMapping("/parse-tree/jobs/{id}/result")
    public ApiResponse<LawByStatusResponse.DocumentInfo> getAsyncParseJobResult(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = Long.parseLong(authentication.getName());
        return ApiResponse.success(
                MessageCode.GET_OCR_JOB_RESULT_SUCCESS.getMessage(),
                ocrParseJobService.getJobResult(id, userId)
        );
    }

    @PostMapping("/parse-tree/jobs/{id}/cancel")
    public ApiResponse<?> cancelAsyncParseJob(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = Long.parseLong(authentication.getName());
        ocrParseJobService.cancelJob(id, userId);
        return ApiResponse.success(MessageCode.CANCEL_OCR_JOB_SUCCESS.getMessage(), null);
    }
}
