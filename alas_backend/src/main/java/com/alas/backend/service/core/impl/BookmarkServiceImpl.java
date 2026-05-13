package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.request.bookmark.BookmarkCountByTypeRequest;
import com.alas.backend.dto.request.bookmark.BookmarksByTypeAndUserIdRequest;
import com.alas.backend.dto.request.bookmark.CreateBookmarkRequest;
import com.alas.backend.dto.request.bookmark.DeleteBookmarkRequest;
import com.alas.backend.dto.request.notificationRequest.CreateNotificationRequest;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkCountByTypeResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkWithNameResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.BookmarkMapper;
import com.alas.backend.model.Bookmark;
import com.alas.backend.model.User;
import com.alas.backend.repository.BookmarkRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.BookmarkService;
import com.alas.backend.service.core.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

import static com.alas.backend.common.enums.BookmarkStatus.ACTIVE;
import static com.alas.backend.common.enums.BookmarkType.*;
import static com.alas.backend.common.enums.UserStatus.INACTIVE;

@Service
@RequiredArgsConstructor
public class BookmarkServiceImpl implements BookmarkService {
    private final UserRepository userRepository;
    private final BookmarkRepository bookmarkRepository;
    private final NotificationService notificationService;
    @Override
    public BookmarkResponse createBookmark(CreateBookmarkRequest createBookmarkRequest) {
        if (createBookmarkRequest == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_REQUEST_NULL);
        }
        if (createBookmarkRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_USER_ID_NULL);
        }
        if (createBookmarkRequest.getBookmarkType() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_TYPE_NULL);
        }
        if (createBookmarkRequest.getTargetId() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_TARGET_ID_NULL);
        }
        User user = userRepository.findById(createBookmarkRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if(bookmarkRepository.existsByUser_IdAndBookmarkTypeAndTargetIdAndStatus(
                createBookmarkRequest.getUserId(),
                createBookmarkRequest.getBookmarkType(),
                createBookmarkRequest.getTargetId(),
                ACTIVE
        )){
            throw new BusinessException(ErrorCode.BOOKMARK_ALREADY_EXISTS);
        }

        Bookmark bookmark = BookmarkMapper.toBookmark(createBookmarkRequest);
        bookmark.setUser(user);
        bookmark.setSavedAt(LocalDateTime.now());
        bookmark.setStatus(ACTIVE);
        Bookmark savedBookmark = bookmarkRepository.save(bookmark);
        // Create notification for bookmark creation
        CreateNotificationRequest createNotificationRequest = new CreateNotificationRequest();
        createNotificationRequest.setUserId(user.getId());
        if(bookmark.getBookmarkType() == LEGAL_DOCUMENT){
            createNotificationRequest.setNotificationType(NotificationType.DOCUMENT_BOOKMARKED);
        } else if(bookmark.getBookmarkType() == QUERY_SESSION){
            createNotificationRequest.setNotificationType(NotificationType.QUERY_SESSION_BOOKMARKED);
        } else if(bookmark.getBookmarkType() == LEGAL_SCENARIO){
            createNotificationRequest.setNotificationType(NotificationType.SCENARIO_MARKED);
        } else if(bookmark.getBookmarkType() == PRECEDENT){
            createNotificationRequest.setNotificationType(NotificationType.PRECEDENT_BOOKMARKED);
        }
        createNotificationRequest.setTitle(MessageCode.CREATE_BOOKMARK_SUCCESS.getMessage());
        createNotificationRequest.setMessage("Tài liệu " + savedBookmark.getTargetId() + " đã được tạo thành công.");
        createNotificationRequest.setTargetType(NotificationTargetType.BOOKMARK);
        createNotificationRequest.setTargetId(savedBookmark.getId());
        createNotificationRequest.setRedirectUrl("/bookmark");

        notificationService.createNotification(createNotificationRequest);

        return BookmarkMapper.toBookmarkResponse(savedBookmark);
    }

    @Override
    public Page<BookmarkWithNameResponse> getBookmarksByTypeAndUserId(BookmarksByTypeAndUserIdRequest bookmarksByTypeAndUserIdRequest) {
        if (bookmarksByTypeAndUserIdRequest == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_REQUEST_NULL);
        }
        if (bookmarksByTypeAndUserIdRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_USER_ID_NULL);
        }
        if (bookmarksByTypeAndUserIdRequest.getBookmarkType() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_TYPE_NULL);
        }
        User user = userRepository.findById(bookmarksByTypeAndUserIdRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if(user.getStatus() == INACTIVE){
            throw new BusinessException(ErrorCode.USER_ALREADY_BANNED);
        }
        Pageable pageable = PageRequest.of(
                bookmarksByTypeAndUserIdRequest.getPage(),
                bookmarksByTypeAndUserIdRequest.getSize(),
                Sort.by("savedAt").descending()
        );

        Page<BookmarkWithNameResponse> bookmarkPage = bookmarkRepository.getBookmarksWithName(
                bookmarksByTypeAndUserIdRequest.getUserId(),
                bookmarksByTypeAndUserIdRequest.getBookmarkType(),
                pageable
        );
        if(bookmarkPage.isEmpty()){
            throw new BusinessException(ErrorCode.BOOKMARK_NOT_FOUND);
        }
        return bookmarkPage;
    }

    @Override
    public BookmarkCountByTypeResponse countByUserIdAndBookmarkType(BookmarkCountByTypeRequest bookmarkCountByTypeRequest) {
        if (bookmarkCountByTypeRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_USER_ID_NULL);
        }
        if (bookmarkCountByTypeRequest.getBookmarkType() == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_TYPE_NULL);
        }
        User user = userRepository.findById(bookmarkCountByTypeRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if(user.getStatus() == INACTIVE){
            throw new BusinessException(ErrorCode.USER_ALREADY_BANNED);
        }
        long count = bookmarkRepository.countByUser_IdAndBookmarkTypeAndStatus(bookmarkCountByTypeRequest.getUserId(), bookmarkCountByTypeRequest.getBookmarkType(), ACTIVE);
        return new BookmarkCountByTypeResponse(bookmarkCountByTypeRequest.getBookmarkType(), count);
    }

    @Override
    public void deleteBookmark(DeleteBookmarkRequest deleteBookmarkRequest) {
        if (deleteBookmarkRequest == null) {
            throw new BusinessException(ErrorCode.BOOKMARK_REQUEST_NULL);
        }
        Bookmark bookmark = bookmarkRepository.findById(deleteBookmarkRequest.getBookmarkId())
                .orElseThrow(() -> new BusinessException(ErrorCode.BOOKMARK_NOT_FOUND));
        bookmark.setStatus(BookmarkStatus.DELETED);
        bookmarkRepository.save(bookmark);
    }
}
