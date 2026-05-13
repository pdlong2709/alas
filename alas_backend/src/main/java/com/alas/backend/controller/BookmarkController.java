package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.bookmark.BookmarkCountByTypeRequest;
import com.alas.backend.dto.request.bookmark.BookmarksByTypeAndUserIdRequest;
import com.alas.backend.dto.request.bookmark.CreateBookmarkRequest;
import com.alas.backend.dto.request.bookmark.DeleteBookmarkRequest;
import com.alas.backend.dto.request.legalCaseRequest.DeleteScenarioRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkCountByTypeResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkWithNameResponse;
import com.alas.backend.service.core.BookmarkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/alas/bookmarks")
@RequiredArgsConstructor
public class BookmarkController {
    private  final BookmarkService bookmarkService;

    @PostMapping("/getAllBookmarksByTypeAndUserId")
    public ApiResponse<Page<BookmarkWithNameResponse>> getAllBookmarksByTypeAndUserId(@Valid @RequestBody BookmarksByTypeAndUserIdRequest bookmarksByTypeAndUserIdRequest) {
        return ApiResponse.success(MessageCode.GET_BOOKMARK_SUCCESS.getMessage(), bookmarkService.getBookmarksByTypeAndUserId(bookmarksByTypeAndUserIdRequest));
    }

    @PostMapping("/createBookmark")
    public ApiResponse<BookmarkResponse> createBookmark(@Valid @RequestBody CreateBookmarkRequest createBookmarkRequest) {
        return ApiResponse.success(MessageCode.CREATE_BOOKMARK_SUCCESS.getMessage(), bookmarkService.createBookmark(createBookmarkRequest));
    }

    @PostMapping("/countByType")
    public ApiResponse<BookmarkCountByTypeResponse> countByUserIdAndBookmarkType(@Valid @RequestBody BookmarkCountByTypeRequest bookmarkCountByTypeRequest) {
        return ApiResponse.success(MessageCode.COUNT_BOOKMARK_SUCCESS.getMessage(), bookmarkService.countByUserIdAndBookmarkType(bookmarkCountByTypeRequest));
    }

    @PostMapping("/deleteBookmark")
    public ApiResponse<?> deleteBookmark (@Valid @RequestBody DeleteBookmarkRequest deleteBookmarkRequest){
        bookmarkService.deleteBookmark(deleteBookmarkRequest);
        return ApiResponse.success(MessageCode.DELETE_BOOKMARK_SUCCESS.getMessage(), null);
    }
}
