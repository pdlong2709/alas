package com.alas.backend.mapper;

import com.alas.backend.dto.request.bookmark.CreateBookmarkRequest;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkResponse;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkWithNameResponse;
import com.alas.backend.model.Bookmark;

public class BookmarkMapper {
    public static BookmarkResponse toBookmarkResponse(Bookmark bookmark) {
        BookmarkResponse bookmarkResponse = new BookmarkResponse();
        bookmarkResponse.setId(bookmark.getId());
        bookmarkResponse.setUserId(bookmark.getUser().getId());
        bookmarkResponse.setBookmarkType(bookmark.getBookmarkType());
        bookmarkResponse.setTargetId(bookmark.getTargetId());
        bookmarkResponse.setSavedAt(bookmark.getSavedAt());
        return bookmarkResponse;
    }

    public static Bookmark toBookmark(CreateBookmarkRequest createBookmarkRequest) {
        Bookmark bookmark = new Bookmark();
        bookmark.setBookmarkType(createBookmarkRequest.getBookmarkType());
        bookmark.setTargetId(createBookmarkRequest.getTargetId());
        return bookmark;
    }

    public static BookmarkWithNameResponse toBookmarkResponseWithName(Bookmark bookmark, String targetName) {
        BookmarkWithNameResponse bookmarkWithNameResponse = new BookmarkWithNameResponse();
        bookmarkWithNameResponse.setId(bookmark.getId());
        bookmarkWithNameResponse.setUserId(bookmark.getUser().getId());
        bookmarkWithNameResponse.setBookmarkType(bookmark.getBookmarkType());
        bookmarkWithNameResponse.setTargetId(bookmark.getTargetId());
        bookmarkWithNameResponse.setTargetName(targetName);
        bookmarkWithNameResponse.setSavedAt(bookmark.getSavedAt());
        return bookmarkWithNameResponse;
    }
}
