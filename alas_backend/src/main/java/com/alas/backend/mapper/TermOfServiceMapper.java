package com.alas.backend.mapper;

import com.alas.backend.dto.response.termOfServiceResponse.TermOfServicePagingResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceResponse;
import com.alas.backend.model.TermsOfService;
import org.springframework.data.domain.Page;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

public class TermOfServiceMapper {
    public static TermOfServiceResponse toTermOfServiceResponse(TermsOfService termOfService) {
        TermOfServiceResponse termOfServiceResponse = new TermOfServiceResponse();
        termOfServiceResponse.setId(termOfService.getId());
        termOfServiceResponse.setTitle(termOfService.getTitle());
        termOfServiceResponse.setContent(termOfService.getContent());
        termOfServiceResponse.setVersion(termOfService.getVersion());
        termOfServiceResponse.setEffectiveFrom(termOfService.getEffectiveFrom());
        termOfServiceResponse.setExpiredTo(termOfService.getExpiredTo());
        termOfServiceResponse.setCreatedBy(termOfService.getCreatedBy().getFullName());
        termOfServiceResponse.setUpdatedBy(termOfService.getUpdatedBy().getFullName());
        termOfServiceResponse.setStatus(termOfService.getStatus());
        termOfServiceResponse.setCreatedAt(termOfService.getCreatedAt());
        termOfServiceResponse.setUpdatedAt(termOfService.getUpdatedAt());
        return termOfServiceResponse;
    }

    public static TermOfServicePagingResponse toTermOfServicePagingResponse(TermsOfService termOfService) {
        TermOfServicePagingResponse termOfServiceResponse = new TermOfServicePagingResponse();
        termOfServiceResponse.setId(termOfService.getId());
        termOfServiceResponse.setTitle(termOfService.getTitle());
        termOfServiceResponse.setVersion(termOfService.getVersion());
        termOfServiceResponse.setEffectiveFrom(termOfService.getEffectiveFrom());
        termOfServiceResponse.setExpiredTo(termOfService.getExpiredTo());
        termOfServiceResponse.setCreatedBy(termOfService.getCreatedBy().getFullName());
        termOfServiceResponse.setUpdatedBy(termOfService.getUpdatedBy().getFullName());
        termOfServiceResponse.setStatus(termOfService.getStatus());
        termOfServiceResponse.setCreatedAt(termOfService.getCreatedAt());
        termOfServiceResponse.setUpdatedAt(termOfService.getUpdatedAt());
        return termOfServiceResponse;
    }

    public static List<TermOfServiceResponse> toTermOfServiceResponseList(List<TermsOfService> termOfServices) {
        List<TermOfServiceResponse> termOfServiceResponseList = new ArrayList<>();
        for (TermsOfService termOfService : termOfServices) {
            termOfServiceResponseList.add(toTermOfServiceResponse(termOfService));
        }
        return termOfServiceResponseList;
    }

    public static Page<TermOfServicePagingResponse> toTermOfServiceResponsePage(Page<TermsOfService> page) {
        return page.map(TermOfServiceMapper::toTermOfServicePagingResponse);
    }
}
