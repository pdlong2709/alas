package com.alas.backend.service.core;

import com.alas.backend.dto.request.querySessionRequest.CreateNewSessionRequest;
import com.alas.backend.dto.request.querySessionRequest.GetAllSessionByUserRequest;
import com.alas.backend.dto.request.querySessionRequest.RenameSessionRequest;
import com.alas.backend.dto.request.querySessionRequest.SearchQuerySessionRequest;
import com.alas.backend.dto.request.querySessionRequest.DeleteSessionRequest;
import com.alas.backend.dto.response.QuerySessionResponse.QuerySessionResponse;

import java.util.List;

public interface QuerySessionService {
    QuerySessionResponse createNewQuerySession(CreateNewSessionRequest createNewSessionRequest);

    List<QuerySessionResponse> getAllQuerySessionsByUser(GetAllSessionByUserRequest getAllSessionByUserRequest);

    void deleteSession(DeleteSessionRequest deleteSessionRequest);

    QuerySessionResponse renameSession(RenameSessionRequest renameSessionRequest);

    List<QuerySessionResponse> searchQuerySession(SearchQuerySessionRequest searchQuerySessionRequest);
}
