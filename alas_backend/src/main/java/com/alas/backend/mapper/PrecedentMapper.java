package com.alas.backend.mapper;

import com.alas.backend.dto.response.legalCaseResponse.PrecedentFilterResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentResponse;
import com.alas.backend.model.Precedent;
import org.springframework.data.domain.Page;

import java.util.List;

public class PrecedentMapper {
    public static PrecedentResponse toPrecedentResponse(Precedent precedent) {
        PrecedentResponse precedentResponse = new PrecedentResponse();
        precedentResponse.setId(precedent.getId());
        precedentResponse.setPrecedentNumber(precedent.getPrecedentNumber());
        precedentResponse.setTitle(precedent.getTitle());
        precedentResponse.setSummary(precedent.getSummary());
        precedentResponse.setContent(precedent.getContent());
        precedentResponse.setLegalProvisions(precedent.getLegalProvisions());
        precedentResponse.setKeywords(precedent.getKeywords());
        precedentResponse.setCaseReference(precedent.getCaseReference());
        precedentResponse.setCourtLevel(precedent.getCourtLevel());
        precedentResponse.setApprovalDate(precedent.getApprovalDate());
        precedentResponse.setAnnouncementDate(precedent.getAnnouncementDate());
        precedentResponse.setAnnouncementNumber(precedent.getAnnouncementNumber());
        precedentResponse.setContentPosition(precedent.getContentPosition());
        precedentResponse.setLegalAnalysis(precedent.getLegalAnalysis());
        precedentResponse.setJudgmentContent(precedent.getJudgmentContent());
        precedentResponse.setPrecedentStatus(precedent.getPrecedentStatus());
        return  precedentResponse;
    }

    public static PrecedentFilterResponse toPrecedentFilterResponse(Precedent precedent) {
        PrecedentFilterResponse precedentResponse = new PrecedentFilterResponse();
        precedentResponse.setId(precedent.getId());
        precedentResponse.setPrecedentNumber(precedent.getPrecedentNumber());
        precedentResponse.setTitle(precedent.getTitle());
        precedentResponse.setKeywords(precedent.getKeywords());
        precedentResponse.setCaseReference(precedent.getCaseReference());
        precedentResponse.setCourtLevel(precedent.getCourtLevel());
        precedentResponse.setApprovalDate(precedent.getApprovalDate());
        precedentResponse.setAnnouncementDate(precedent.getAnnouncementDate());
        precedentResponse.setAnnouncementNumber(precedent.getAnnouncementNumber());
        precedentResponse.setPrecedentStatus(precedent.getPrecedentStatus());
        return  precedentResponse;
    }

    public static List<PrecedentResponse> toPrecedentResponseList(List<Precedent> precedents) {
        return precedents.stream()
                .map(PrecedentMapper::toPrecedentResponse)
                .toList();
    }

    public static Page<PrecedentFilterResponse> toPrecedentResponsePage(Page<Precedent> precedents) {
        return precedents.map(PrecedentMapper::toPrecedentFilterResponse);
    }

    public static Page<PrecedentResponse> toPrecedentResponseUserPage(Page<Precedent> precedents) {
        return precedents.map(PrecedentMapper::toPrecedentResponse);
    }
}
