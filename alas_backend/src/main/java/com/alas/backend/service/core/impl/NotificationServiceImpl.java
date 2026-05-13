package com.alas.backend.service.core.impl;

import com.alas.backend.dto.request.notificationRequest.*;
import com.alas.backend.dto.response.notificationResponse.NotificationCountResponse;
import com.alas.backend.dto.response.notificationResponse.NotificationResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.NotificationMapper;
import com.alas.backend.model.Notification;
import com.alas.backend.model.User;
import com.alas.backend.repository.NotificationRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    @Override
    public void createNotification(CreateNotificationRequest createNotificationRequest) {
        if(createNotificationRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User user = userRepository
                .findById(createNotificationRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(createNotificationRequest.getNotificationType() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION_TYPE);
        }

        if(createNotificationRequest.getTitle() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION_TITLE);
        }

        if(createNotificationRequest.getMessage() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION_MESSAGE);
        }

        if(createNotificationRequest.getTargetType() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION_TARGET_TYPE);
        }

        if(createNotificationRequest.getTargetId() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION_TARGET);
        }

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(createNotificationRequest.getNotificationType());
        notification.setTitle(createNotificationRequest.getTitle());
        notification.setMessage(createNotificationRequest.getMessage());
        notification.setTargetType(createNotificationRequest.getTargetType());
        notification.setTargetId(createNotificationRequest.getTargetId());
        notification.setRedirectUrl(createNotificationRequest.getRedirectUrl());

        notificationRepository.save(notification);
    }

    @Override
    public Page<NotificationResponse> getAllNotificationsByUser(GetAllNotificationByUserRequest getAllNotificationByUser) {
        if (getAllNotificationByUser == null || getAllNotificationByUser.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        Pageable pageable = PageRequest.of(
                getAllNotificationByUser.getPage(),
                getAllNotificationByUser.getSize(),
                Sort.by(
                        Sort.Order.asc("isRead"),
                        Sort.Order.desc("createdAt")
                )
        );

        User user = userRepository
                .findById(getAllNotificationByUser.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Page<Notification> notifications =
                notificationRepository
                        .findByUserIdAndIsDeletedFalse(getAllNotificationByUser.getUserId(), pageable);

        return NotificationMapper.toNotificationResponsePage(notifications);
    }

    @Override
    public List<NotificationResponse> getTop5NewestNotificationsByUser(GetTop5NotificationByUserRequest getTop5NotificationByUserRequest) {
        if (getTop5NotificationByUserRequest == null || getTop5NotificationByUserRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        List<Notification> notifications = notificationRepository.findTop5ByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(getTop5NotificationByUserRequest.getUserId());

        return NotificationMapper.toNotificationResponseList(notifications);
    }

    @Override
    public NotificationCountResponse countNotificationByUser(CountNotificationByUserRequest countNotificationByUser) {
        if (countNotificationByUser.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        if (!userRepository.existsById(countNotificationByUser.getUserId())) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND);
        }

        Long total = notificationRepository
                .countByUserIdAndIsDeletedFalse(countNotificationByUser.getUserId());

        Long unread = notificationRepository
                .countByUserIdAndIsDeletedFalseAndIsReadFalse(countNotificationByUser.getUserId());

        NotificationCountResponse notificationCountResponse = new NotificationCountResponse();
        notificationCountResponse.setTotalNotifications(total);
        notificationCountResponse.setTotalUnreadNotifications(unread);

        return notificationCountResponse;
    }

    @Override
    public NotificationResponse getDetailNotification(DetailNotificationRequest detailNotificationRequest) {
        if(detailNotificationRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User user = userRepository
                .findById(detailNotificationRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(detailNotificationRequest.getNotificationId() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION);
        }

        Notification notification = notificationRepository
                .findById(detailNotificationRequest.getNotificationId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_NOTIFICATION));

        if(!user.getId().equals(notification.getUser().getId())){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        return NotificationMapper.toNotificationResponse(notification);
    }

    @Override
    public Page<NotificationResponse> filterNotifications(FilterNotificationRequest filterNotificationRequest) {
        if (filterNotificationRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User user = userRepository
                .findById(filterNotificationRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Pageable pageable = PageRequest.of(
                filterNotificationRequest.getPage(),
                filterNotificationRequest.getSize(),
                Sort.by(
                        Sort.Order.asc("isRead"),
                        Sort.Order.desc("createdAt")
                )
        );

        Page<Notification> page = notificationRepository.filterNotifications(
                filterNotificationRequest.getUserId(),
                filterNotificationRequest.getKeyword(),
                filterNotificationRequest.getIsRead(),
                filterNotificationRequest.getCreatedFrom(),
                filterNotificationRequest.getCreatedTo(),
                pageable
        );

        if(page == null ||  page.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_NOTIFICATION);
        }

        return NotificationMapper.toNotificationResponsePage(page);
    }

    @Override
    public void markAsReadNotification(MarkAsReadNotiRequest markAsReadNotiRequest) {
        if(markAsReadNotiRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User user = userRepository
                .findById(markAsReadNotiRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(markAsReadNotiRequest.getNotificationId() == null){
            throw new BusinessException(ErrorCode.EMPTY_NOTIFICATION);
        }

        Notification notification = notificationRepository
                .findById(markAsReadNotiRequest.getNotificationId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_NOTIFICATION));

        if(!user.getId().equals(notification.getUser().getId())){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(notification.getIsRead() == true){
            throw new BusinessException(ErrorCode.NOTIFICATION_ALREADY_READ);
        }

        notification.setIsRead(true);
        notification.setReadAt(LocalDateTime.now());

        notificationRepository.save(notification);
    }

    @Override
    public void markAllAsReadNotification(MarkAllAsReadNotiRequest markAllAsReadNotiRequest) {
        if(markAllAsReadNotiRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User user = userRepository
                .findById(markAllAsReadNotiRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        List<Notification> notifications = notificationRepository.findByUser_IdAndIsReadFalse(markAllAsReadNotiRequest.getUserId());

        if(notifications == null || notifications.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_NOTIFICATION);
        }

        for(Notification notification : notifications){
            notification.setIsRead(true);
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        }
    }
}
