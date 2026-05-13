package com.alas.backend.mapper;

import com.alas.backend.dto.response.QuerySessionResponse.QuerySessionResponse;
import com.alas.backend.model.QuerySession;

import java.util.List;

public class QuerySessionMapper {
    public static QuerySessionResponse toQuerySessionResponse(QuerySession querySession) {
        QuerySessionResponse querySessionResponse = new QuerySessionResponse();
        querySessionResponse.setId(querySession.getId());
        querySessionResponse.setTitle(querySession.getTitle());
        querySessionResponse.setComplexityLevel(querySession.getComplexityLevel() != null ? querySession.getComplexityLevel().toString() : "");
        querySessionResponse.setDetectedField(querySession.getDetectedField());
        querySessionResponse.setCreatedAt(querySession.getCreatedAt());
        querySessionResponse.setClosedAt(querySession.getClosedAt());
        querySessionResponse.setHasWarningSimilarCases(querySession.isHasWarningSimilarCases());
        return querySessionResponse;
    }

    public static List<QuerySessionResponse> toQuerySessionResponseList(List<QuerySession> querySessions) {
        return querySessions.stream()
                .map(QuerySessionMapper::toQuerySessionResponse)
                .toList();
    }
}
