package com.alas.backend.dto.request.sectionRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditListSectionByChapterRequest {
    private Long chapterId;
    private List<EditLegalSectionRequest> editSectionByChapterRequestList;
}

