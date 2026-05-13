package com.alas.backend.dto.response.bookmarkResponse;

import com.alas.backend.common.enums.BookmarkType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class BookmarkWithNameResponse {
    private Long id;
    private Long userId;
    private BookmarkType bookmarkType;
    private Long targetId;
    private String targetName;
    private LocalDateTime savedAt;
}
