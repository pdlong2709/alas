package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.request.querySessionRequest.CreateNewSessionRequest;
import com.alas.backend.dto.request.querySessionRequest.GetAllSessionByUserRequest;
import com.alas.backend.dto.request.querySessionRequest.RenameSessionRequest;
import com.alas.backend.dto.request.querySessionRequest.SearchQuerySessionRequest;
import com.alas.backend.dto.request.querySessionRequest.DeleteSessionRequest;
import com.alas.backend.dto.response.QuerySessionResponse.QuerySessionResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.QuerySessionMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.QuerySessionService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class QuerySessionServiceImpl implements QuerySessionService {
    private final QuerySessionRepository querySessionRepository;
    private final UserRepository userRepository;
    private final QueryMessageRepository queryMessageRepository;
    private final AIAnswerRepository aiAnswerRepository;
    private final AiAnswerFeedbackRepository aiAnswerFeedbackRepository;
    private final NotificationRepository notificationRepository;
    private final ExpertReviewRepository expertReviewRepository;

    @Override
    public QuerySessionResponse createNewQuerySession(CreateNewSessionRequest createNewSessionRequest) {
        if(createNewSessionRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(createNewSessionRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(foundUser.getStatus().equals(UserStatus.INACTIVE)){
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        Optional<QuerySession> latestSessionOpt =
                querySessionRepository.findTopByUserIdOrderByCreatedAtDesc(foundUser.getId());

        if (latestSessionOpt.isPresent()) {
            QuerySession latestSession = latestSessionOpt.get();

            long messageCount = queryMessageRepository.countBySessionId(latestSession.getId());

            if (messageCount == 0) {
                throw new BusinessException(ErrorCode.LAST_SESSION_NOT_USED);
            }
        }

        Long count = querySessionRepository.countByUserId(foundUser.getId()) + 1;

        QuerySession querySession =  new QuerySession();
        querySession.setUser(foundUser);
        querySession.setTitle("Đoạn chat mới " + count);

        QuerySession savedSession = querySessionRepository.save(querySession);

        Notification newNotification = new Notification();
        newNotification.setUser(foundUser);
        newNotification.setType(NotificationType.QUERY_SESSION_CREATED);
        newNotification.setTitle(MessageCode.CREATE_NEW_QUERY_SESSION_SUCCESS.getMessage());
        newNotification.setMessage("Bạn vừa tạo thành công phiên chat mới");
        newNotification.setTargetType(NotificationTargetType.QUERY_SESSION);
        newNotification.setTargetId(savedSession.getId());
        newNotification.setRedirectUrl("/ai-consultation?sessionId=" + savedSession.getId() );
        notificationRepository.save(newNotification);

        return QuerySessionMapper.toQuerySessionResponse(savedSession);
    }

    @Override
    public List<QuerySessionResponse> getAllQuerySessionsByUser(GetAllSessionByUserRequest getAllSessionByUserRequest) {
        if(getAllSessionByUserRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(getAllSessionByUserRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(foundUser.getStatus().equals(UserStatus.INACTIVE)){
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        List<QuerySession> querySessions = querySessionRepository.findByUser_IdOrderByUpdatedAtDesc(getAllSessionByUserRequest.getUserId());

//        if(querySessions == null || querySessions.isEmpty()){
//            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
//        }

        return QuerySessionMapper.toQuerySessionResponseList(querySessions);
    }

    @Override
    @Transactional
    public void deleteSession(DeleteSessionRequest deleteSessionRequest) {
        if(deleteSessionRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(deleteSessionRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(foundUser.getStatus().equals(UserStatus.INACTIVE)){
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        if(deleteSessionRequest.getSessionId() == null){
            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
        }

        QuerySession querySession = querySessionRepository
                .findById(deleteSessionRequest.getSessionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));

        String title = querySession.getTitle();
        Long targetId = querySession.getId();

        if(!foundUser.getId().equals(querySession.getUser().getId())){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        List<QueryMessage> queryMessages = queryMessageRepository.findBySession_Id(deleteSessionRequest.getSessionId());

        for(QueryMessage queryMessage : queryMessages){
            List<ExpertReview> foundReview = expertReviewRepository.findByQueryMessage(queryMessage);
            if(!foundReview.isEmpty()){
                throw new BusinessException(ErrorCode.MUST_NOT_DELETE);
            }
        }

        List<AIAnswer> aiAnswers = aiAnswerRepository.findBySession_Id(deleteSessionRequest.getSessionId());

        for (AIAnswer ai : aiAnswers) {
            if (ai.getCitations() != null) {
                ai.getCitations().clear();
            }
            if (ai.getAnswerScenarios() != null) {
                ai.getAnswerScenarios().clear();
            }
            if (ai.getAnswerPrecedents() != null) {
                ai.getAnswerPrecedents().clear();
            }
        }

        aiAnswerRepository.deleteAll(aiAnswers);

        for(QueryMessage msg : queryMessages){
            aiAnswerFeedbackRepository.deleteByQueryMessage_Id(msg.getId());
        }

        queryMessageRepository.deleteBySession_Id(deleteSessionRequest.getSessionId());

        querySessionRepository.delete(querySession);

        Notification newNotification = new Notification();
        newNotification.setUser(foundUser);
        newNotification.setType(NotificationType.QUERY_SESSION_DELETED);
        newNotification.setTitle(MessageCode.DELETE_QUERY_SESSION_SUCCESS.getMessage());
        newNotification.setMessage("Bạn vừa xóa phiên chat \"<b><i>" + title + "</i></b>\"");
        newNotification.setTargetType(NotificationTargetType.QUERY_SESSION);
        newNotification.setTargetId(targetId);
        newNotification.setRedirectUrl("/ai-consultation");
        notificationRepository.save(newNotification);
    }

    @Override
    public QuerySessionResponse renameSession(RenameSessionRequest renameSessionRequest) {
        if(renameSessionRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(renameSessionRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(foundUser.getStatus().equals(UserStatus.INACTIVE)){
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        if(renameSessionRequest.getSessionId() == null){
            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
        }

        QuerySession querySession = querySessionRepository
                .findById(renameSessionRequest.getSessionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));

        if(!foundUser.getId().equals(querySession.getUser().getId())){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        querySession.setTitle(renameSessionRequest.getTitle());

        QuerySession savedQuerySession = querySessionRepository.save(querySession);

        Notification newNotification = new Notification();
        newNotification.setUser(foundUser);
        newNotification.setType(NotificationType.QUERY_SESSION_UPDATED);
        newNotification.setTitle(MessageCode.UPDATE_QUERY_SESSION_SUCCESS.getMessage());
        newNotification.setMessage("Bạn vừa đổi tên phiên chat thành \"<b><i>" + savedQuerySession.getTitle() + "</i></b>\"");
        newNotification.setTargetType(NotificationTargetType.QUERY_SESSION);
        newNotification.setTargetId(savedQuerySession.getId());
        newNotification.setRedirectUrl("/ai-consultation?sessionId=" + savedQuerySession.getId());
        notificationRepository.save(newNotification);

        return QuerySessionMapper.toQuerySessionResponse(savedQuerySession);
    }

    @Override
    public List<QuerySessionResponse> searchQuerySession(SearchQuerySessionRequest searchQuerySessionRequest) {
        if(searchQuerySessionRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(searchQuerySessionRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(foundUser.getStatus().equals(UserStatus.INACTIVE)){
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        if(searchQuerySessionRequest.getTitle() == null){
            throw new BusinessException(ErrorCode.EMPTY_SESSION_TITLE);
        }

        List<QuerySession> foundSession = querySessionRepository
                .findByUserAndTitle(searchQuerySessionRequest.getUserId(), searchQuerySessionRequest.getTitle());

        if(foundSession == null || foundSession.isEmpty()){
            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
        }

        return QuerySessionMapper.toQuerySessionResponseList(foundSession);
    }
}
