package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.queryMessageRequest.GetAllMessagesBySessionRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.QueryMessageResponse.QueryMessageResponse;
import com.alas.backend.service.core.QueryMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/queryMessages")
public class QueryMessageController {
    private final QueryMessageService queryMessageService;

    @PostMapping("/getAllMessagesBySession")
    public ApiResponse<List<QueryMessageResponse>> getAllMessagesBySession(@RequestBody GetAllMessagesBySessionRequest getAllMessagesBySessionRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_MESSAGE_BY_SESSION_SUCCESS.getMessage(), queryMessageService.getAllMessagesBySession(getAllMessagesBySessionRequest));
    }
}
