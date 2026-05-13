package com.alas.backend.dto.request.bookmark;

import com.alas.backend.common.enums.BookmarkType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateBookmarkRequest {
    private Long userId;
    private BookmarkType bookmarkType;
    private Long targetId;
}
