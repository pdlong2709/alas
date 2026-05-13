package com.alas.backend.mapper;

import com.alas.backend.dto.response.aiAnswerResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.model.AIAnswer;
import com.alas.backend.service.helper.SimilarCaseHelper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class AiAnswerMapper {

    private final SimilarCaseHelper similarCaseHelper;

    public AiAnswerResponse toAiAnswerResponse(AIAnswer aiAnswer) {
        List<SimilarCaseResponse> similarCases =
                similarCaseHelper.loadSimilarCasesFromRelations(aiAnswer.getId());

        AiAnswerResponse aiAnswerResponse = new AiAnswerResponse();
        aiAnswerResponse.setAiAnswerId(aiAnswer.getId());
        aiAnswerResponse.setSessionId(aiAnswer.getSession().getId());
        aiAnswerResponse.setExplanation(aiAnswer.getExplanation());
        aiAnswerResponse.setSimilarCases(similarCases);
        aiAnswerResponse.setActionSteps(aiAnswer.getActionSteps());
        aiAnswerResponse.setWarningNote(aiAnswer.getWarningNote());
        aiAnswerResponse.setAiAnswerStatus(aiAnswer.getStatus());
        aiAnswerResponse.setExpertComment(aiAnswer.getExpertComment());
        aiAnswerResponse.setWarningSimilarCases(aiAnswer.getWarningSimilarCases());
        aiAnswerResponse.setOwnerData(aiAnswer.isOwnerData());
        aiAnswerResponse.setCreatedAt(aiAnswer.getCreatedAt());
        return aiAnswerResponse;
    }

    public List<AiAnswerResponse> toAiAnswerResponseList(List<AIAnswer> aiAnswers) {
        return aiAnswers.stream()
                .map(this::toAiAnswerResponse)
                .toList();
    }
}