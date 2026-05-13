package com.alas.backend.service.core;

import com.alas.backend.dto.request.queryMessageRequest.GetAllMessagesBySessionRequest;
import com.alas.backend.dto.response.QueryMessageResponse.QueryMessageResponse;

import java.util.List;

public interface QueryMessageService {
    List<QueryMessageResponse> getAllMessagesBySession(GetAllMessagesBySessionRequest getAllMessagesBySessionRequest);
}
