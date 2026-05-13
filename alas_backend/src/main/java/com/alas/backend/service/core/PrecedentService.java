package com.alas.backend.service.core;

import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentFilterResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentStatisticResponse;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

public interface PrecedentService {
    Page<PrecedentResponse> getAllValidPrecedents(GetAllValidPrecedentRequest request);

    List<PrecedentResponse> getAllPrecedents();

    PrecedentResponse getDetailPrecedent(DetailPrecedentRequest detailPrecedentRequest);

    Page<PrecedentResponse> filterPrecedent(FilterPrecedentRequest filterPrecedentRequest);

    Page<PrecedentFilterResponse> filterPrecedentAdmin(FilterPrecedentAdminRequest request);

    PrecedentResponse createPrecedent(CreatePrecedentRequest createPrecedentRequest);

    PrecedentResponse editPrecedent(EditPrecedentRequest editPrecedentRequest);

    void deletePrecedent(DeletePrecedentRequest deletePrecedentRequest);

    void publishPrecedent(PublishPrecedentRequest request);

    void unPublishPrecedent(PublishPrecedentRequest request);

    PrecedentStatisticResponse getPrecedentStatistics();
}
