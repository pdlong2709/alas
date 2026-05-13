package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.UserRole;
import com.alas.backend.dto.request.queryMessageRequest.GetAllMessagesBySessionRequest;
import com.alas.backend.dto.response.QueryMessageResponse.QueryMessageResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.QueryMessageMapper;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.model.QuerySession;
import com.alas.backend.model.User;
import com.alas.backend.repository.QueryMessageRepository;
import com.alas.backend.repository.QuerySessionRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.QueryMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QueryMessageServiceImpl implements QueryMessageService {
    private final QueryMessageRepository queryMessageRepository;
    private final QuerySessionRepository querySessionRepository;
    private final UserRepository userRepository;

    @Override
    public List<QueryMessageResponse> getAllMessagesBySession(GetAllMessagesBySessionRequest getAllMessagesBySessionRequest) {
        if(getAllMessagesBySessionRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(getAllMessagesBySessionRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(getAllMessagesBySessionRequest.getSessionId() == null){
            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
        }

        QuerySession querySession = querySessionRepository
                .findById(getAllMessagesBySessionRequest.getSessionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));

        if(!foundUser.getId().equals(querySession.getUser().getId())){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        List<QueryMessage> queryMessages = queryMessageRepository
                .findBySession_Id(getAllMessagesBySessionRequest.getSessionId());

//        if(queryMessages == null || queryMessages.isEmpty()){
//            throw new BusinessException(ErrorCode.EMPTY_QUERY_MESSAGE);
//        }

        return QueryMessageMapper.toQueryMessageResponseList(queryMessages);
    }
}
