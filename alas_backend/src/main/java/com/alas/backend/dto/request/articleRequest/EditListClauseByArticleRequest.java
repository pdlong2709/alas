package com.alas.backend.dto.request.articleRequest;

import com.alas.backend.dto.request.clauseRequest.EditLegalClauseRequest;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditListClauseByArticleRequest {
    private Long articleId;
    private List<EditLegalClauseRequest> editClauseByArticleRequestList;
}
