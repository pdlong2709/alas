package com.alas.backend.dto.request.bookmark;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class DeleteBookmarkRequest {
    private Long bookmarkId;
}
