package com.alas.backend.dto.response.bookmarkResponse;

import com.alas.backend.common.enums.BookmarkType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class BookmarkCountByTypeResponse {
    private BookmarkType bookmarkType;
    private long quantity;
}
