package com.alas.backend.service.core;

import com.alas.backend.dto.request.lawRequest.*;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.LegalDocumentResponse;
import com.alas.backend.dto.response.lawResponse.StatisticDocumentResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface LegalDocumentService {
    LawByStatusResponse.DocumentInfo getLawByStatus(LawByStatusRequest request);
    Page<LegalDocumentResponse> findAllByStatus(LegalDocumentByStatusRequest legalDocumentByStatusRequest);
    List<LegalDocumentResponse> findAllByStatusNoPage(LegalDocumentNoPageRequest legalDocumentNoPageRequest);
    Page<LegalDocumentResponse> filterLegalDocument(FilterLegalDocumentRequest filterLegalDocumentRequest);
    LawByStatusResponse.DocumentInfo saveDocument(CreateDocumentRequest request);
    StatisticDocumentResponse statisticDocument(StatisticDocumentRequest statisticDocumentRequest);
    Page<LegalDocumentResponse> findAllLegalDocument(LegalDocumentRequest legalDocumentRequest);
    Page<LegalDocumentResponse> findAllValidLegalDocument(LegalDocumentRequest legalDocumentRequest);
    void validOrInValidDocument(ValidDocumentRequest validDocumentRequest);
    LegalDocumentResponse editLegalDocument(EditDocumentRequest editDocumentRequest);
}
