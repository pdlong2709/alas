package com.alas.backend.service.core;

import com.alas.backend.common.enums.BookmarkType;
import com.alas.backend.dto.request.bookmark.BookmarkCountByTypeRequest;
import com.alas.backend.dto.request.bookmark.BookmarksByTypeAndUserIdRequest;
import com.alas.backend.dto.request.bookmark.CreateBookmarkRequest;
import com.alas.backend.dto.request.bookmark.DeleteBookmarkRequest;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkCountByTypeResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkWithNameResponse;
import org.springframework.data.domain.Page;

public interface BookmarkService {
    BookmarkResponse createBookmark(CreateBookmarkRequest createBookmarkRequest);
    Page<BookmarkWithNameResponse> getBookmarksByTypeAndUserId(BookmarksByTypeAndUserIdRequest bookmarksByTypeAndUserIdRequest);
    void deleteBookmark(DeleteBookmarkRequest deleteBookmarkRequest);
    BookmarkCountByTypeResponse countByUserIdAndBookmarkType(BookmarkCountByTypeRequest bookmarkCountByTypeRequest);
}
