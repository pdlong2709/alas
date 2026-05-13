package com.alas.backend.mapper;

import com.alas.backend.dto.response.QueryMessageResponse.QueryMessageResponse;
import com.alas.backend.model.QueryMessage;

import java.util.List;

public class QueryMessageMapper {
    public static QueryMessageResponse toQueryMessageResponse(QueryMessage queryMessage) {
        QueryMessageResponse queryMessageResponse = new QueryMessageResponse();
        queryMessageResponse.setId(queryMessage.getId());
        queryMessageResponse.setSender(queryMessage.getSender() != null ? queryMessage.getSender().toString() : "");
        queryMessageResponse.setContent(queryMessage.getContent());
        queryMessageResponse.setCreatedAt(queryMessage.getCreatedAt());
        return queryMessageResponse;
    }

    public static List<QueryMessageResponse> toQueryMessageResponseList(List<QueryMessage> queryMessageList) {
        return queryMessageList.stream()
                .map(QueryMessageMapper::toQueryMessageResponse)
                .toList();
    }
}
