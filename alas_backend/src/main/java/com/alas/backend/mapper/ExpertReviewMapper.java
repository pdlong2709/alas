package com.alas.backend.mapper;

import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewResponse;
import com.alas.backend.model.ExpertReview;
import com.alas.backend.service.helper.ExpertReviewSimilarCaseHelper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class ExpertReviewMapper {

    private final ExpertReviewSimilarCaseHelper similarCaseHelper;

    public ExpertReviewResponse toExpertReviewResponse(ExpertReview review) {
        if (review == null) return null;

        // Load similar cases từ quan hệ N-N
        List<SimilarCaseResponse> similarCases =
                similarCaseHelper.loadSimilarCasesFromReview(review.getId());

        return ExpertReviewResponse.builder()
                .id(review.getId())
                .question(review.getQuestion())
                .queryMessageId(review.getQueryMessage().getId())
                .expertId(review.getExpert().getId())
                .expertName(review.getExpert().getFullName())
                .editedSummary(review.getEditedSummary())
                .editedLegalBasis(review.getEditedLegalBasis())
                .editedAnalysis(review.getEditedAnalysis())
                .editedConclusion(review.getEditedConclusion())
                .editedSimilarCases(similarCases)
                .editedActionSteps(review.getEditedActionSteps())
                .editedNote(review.getEditedNote())
                .comment(review.getComment())
                .status(review.getStatus())
                .reviewedAt(review.getReviewedAt())
                .createdAt(review.getCreatedAt())
                .build();
    }

    public Page<ExpertReviewResponse> toExpertReviewResponsePage(Page<ExpertReview> reviews) {
        return reviews.map(this::toExpertReviewResponse);
    }
}