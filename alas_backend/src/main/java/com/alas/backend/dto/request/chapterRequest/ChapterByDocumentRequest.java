package com.alas.backend.dto.request.chapterRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ChapterByDocumentRequest {
    private String documentTitle;
}
