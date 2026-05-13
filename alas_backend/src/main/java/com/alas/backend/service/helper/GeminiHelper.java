package com.alas.backend.service.helper;

import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.service.gemini.GeminiChatService;
import com.alas.backend.service.gemini.PromptBuilder;
import com.alas.backend.service.gemini.ResponseParser;
import com.alas.backend.service.search.SearchResults;
import com.alas.backend.service.search.VectorSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class GeminiHelper {

    private final GeminiChatService geminiChatService;
    private final PromptBuilder promptBuilder;
    private final ResponseParser responseParser;
    private final ChatHistoryHelper chatHistoryHelper;

    public AiAnswerResponse processWithGemini(String question,
                                              SearchResults searchResults,
                                              List<QueryMessage> chatHistory) {

        String formattedHistory = chatHistoryHelper.formatHistoryForPrompt(chatHistory);

        String prompt;

        boolean hasVectorData = hasValidVectorData(searchResults);

        if (hasVectorData) {
            prompt = promptBuilder.buildPromptWithHierarchy(
                    question,
                    searchResults.getEnrichedArticles(),
                    searchResults.getClauses(),
                    searchResults.getScenarios(),
                    searchResults.getPrecedents(),
                    formattedHistory
            );
        } else {
            prompt = promptBuilder.buildPromptBasic(
                    question,
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of(),
                    formattedHistory
            );
        }

        String geminiResponse = geminiChatService.ask(prompt);

        AiAnswerResponse response = responseParser.parse(geminiResponse);

        response.setOwnerData(hasVectorData);

        return response;
    }

    private boolean hasValidVectorData(SearchResults searchResults) {
        if (searchResults == null) {
            return false;
        }

        boolean hasArticles = searchResults.getArticles() != null && !searchResults.getArticles().isEmpty();
        boolean hasClauses = searchResults.getClauses() != null && !searchResults.getClauses().isEmpty();
        boolean hasScenarios = searchResults.getScenarios() != null && !searchResults.getScenarios().isEmpty();
        boolean hasPrecedents = searchResults.getPrecedents() != null && !searchResults.getPrecedents().isEmpty();
        boolean hasEnriched = searchResults.getEnrichedArticles() != null && !searchResults.getEnrichedArticles().isEmpty();

        return hasArticles || hasClauses || hasScenarios || hasPrecedents || hasEnriched;
    }
}