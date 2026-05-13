package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.querySessionRequest.CreateNewSessionRequest;
import com.alas.backend.dto.request.querySessionRequest.GetAllSessionByUserRequest;
import com.alas.backend.dto.request.querySessionRequest.RenameSessionRequest;
import com.alas.backend.dto.request.querySessionRequest.SearchQuerySessionRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.request.querySessionRequest.DeleteSessionRequest;
import com.alas.backend.dto.response.QuerySessionResponse.QuerySessionResponse;
import com.alas.backend.service.core.QuerySessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/querySessions")
public class QuerySessionController {
    private final QuerySessionService querySessionService;

    @PostMapping("/createNewQuerySession")
    public ApiResponse<?> createNewQuerySession(@RequestBody CreateNewSessionRequest createNewSessionRequest){
        return ApiResponse.success(MessageCode.CREATE_NEW_QUERY_SESSION_SUCCESS.getMessage(), querySessionService.createNewQuerySession(createNewSessionRequest));
    }

    @PostMapping("/getAllQuerySessionsByUser")
    public ApiResponse<List<QuerySessionResponse>> getAllQuerySessionsByUser(@RequestBody GetAllSessionByUserRequest getAllSessionByUserRequest){
        return ApiResponse.success(MessageCode.GET_ALL_QUERY_SESSION_BY_USER_SUCCESS.getMessage(), querySessionService.getAllQuerySessionsByUser(getAllSessionByUserRequest));
    }

    @PostMapping("/deleteSession")
    public ApiResponse<?> deleteSession(@RequestBody DeleteSessionRequest deleteSessionRequest){
        querySessionService.deleteSession(deleteSessionRequest);
        return ApiResponse.success(MessageCode.DELETE_SESSION_SUCCESS.getMessage(), null);
    }

    @PostMapping("/renameSession")
    public ApiResponse<QuerySessionResponse> renameSession(@RequestBody RenameSessionRequest renameSessionRequest){
        return ApiResponse.success(MessageCode.RENAME_SESSION_SUCCESS.getMessage(), querySessionService.renameSession(renameSessionRequest));
    }

    @PostMapping("/searchQuerySession")
    public ApiResponse<List<QuerySessionResponse>> searchQuerySession(@RequestBody SearchQuerySessionRequest searchQuerySessionRequest){
        return ApiResponse.success(MessageCode.SEARCH_QUERY_SESSION_SUCCESS.getMessage(), querySessionService.searchQuerySession(searchQuerySessionRequest));
    }
}
