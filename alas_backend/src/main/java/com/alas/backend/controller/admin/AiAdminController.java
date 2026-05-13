package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.service.embedding.EmbeddingGenerationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/admin/embedding")
@RequiredArgsConstructor
@Slf4j
public class AiAdminController {

    private final EmbeddingGenerationService embeddingGenerationService;

    @PostMapping("/generate/all")
    public ApiResponse<?> generateAllEmbeddings() {
        embeddingGenerationService.generateAllEmbeddings();
        return ApiResponse.success(MessageCode.EMBED_ALL_DATA_SUCCESS.getMessage(),null);
    }

    @PostMapping("/generate/articles")
    public ApiResponse<?> generateArticleEmbeddings() {
        embeddingGenerationService.generateArticleEmbeddings();
        return ApiResponse.success(MessageCode.EMBED_ARTICLE_SUCCESS.getMessage(),null);
    }

    @PostMapping("/generate/clauses")
    public ApiResponse<?> generateClauseEmbeddings() {
        embeddingGenerationService.generateClauseEmbeddings();
        return  ApiResponse.success(MessageCode.EMBED_CLAUSE_SUCCESS.getMessage(),null);
    }

    @PostMapping("/generate/scenarios")
    public ApiResponse<?> generateScenarioEmbeddings() {
        embeddingGenerationService.generateScenarioEmbeddings();
        return  ApiResponse.success(MessageCode.EMBED_SCENARIO_SUCCESS.getMessage(),null);
    }

    @PostMapping("/generate/precedents")
    public ApiResponse<?> generatePrecedentEmbeddings() {
        embeddingGenerationService.generatePrecedentEmbeddings();
        return ApiResponse.success(MessageCode.EMBED_PRECEDENT_SUCCESS.getMessage(),null);
    }

    @PostMapping("/generate/queryMessages")
    public ApiResponse<?> generateQueryMessageEmbeddings() {
        embeddingGenerationService.generateQueryMessageEmbeddings();
        return ApiResponse.success(MessageCode.EMBED_QUERY_MESSAGE_SUCCESS.getMessage(), null);
    }

    @PostMapping("/generate/aiAnswers")
    public ApiResponse<?> generateAIAnswerEmbeddings() {
        embeddingGenerationService.generateAIAnswerEmbeddings();
        return ApiResponse.success(MessageCode.EMBED_AI_ANSWER_SUCCESS.getMessage(), null);
    }
}