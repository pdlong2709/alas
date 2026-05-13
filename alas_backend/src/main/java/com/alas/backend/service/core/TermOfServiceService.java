package com.alas.backend.service.core;

import com.alas.backend.dto.request.termOfServiceRequest.*;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServicePagingResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceStatisticResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface TermOfServiceService {
    List<TermOfServiceResponse> findTermOfServicesByStatus (TermOfServiceByStatusRequest termOfServiceByStatusRequest);

    List<TermOfServiceResponse> filterTermOfServices(FilterTermOfServiceRequest filterTermOfServiceRequest);

    TermOfServiceResponse createTermOfService(CreateTermOfServiceRequest request, Long adminId);

    TermOfServiceResponse editTermOfService(EditTermOfServiceRequest request, Long adminId);

    void deleteTermOfService(DeleteTermOfServiceRequest request);

    TermOfServiceResponse publishTermOfService(PublishTermOfServiceRequest request);

    TermOfServiceStatisticResponse getTermOfServiceStatistics();

    Page<TermOfServicePagingResponse> filterTermOfServicesAdmin(FilterTermOfServiceAdminRequest filterTermOfServiceRequest);

    TermOfServiceResponse getTermOfServiceDetail(Long termOfServiceId);
}
