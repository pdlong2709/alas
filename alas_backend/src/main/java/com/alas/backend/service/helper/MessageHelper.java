// ============================================================
// MessageHelper.java - Thêm method buildFullContent
// ============================================================

package com.alas.backend.service.helper;

import com.alas.backend.common.enums.AIAnswerStatus;
import com.alas.backend.common.enums.MessageSender;
import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.model.AIAnswer;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.model.QuerySession;
import com.alas.backend.repository.AIAnswerRepository;
import com.alas.backend.repository.QueryMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class MessageHelper {

    private final AIAnswerRepository aiAnswerRepository;
    private final QueryMessageRepository messageRepository;

    public AIAnswer saveAIAnswer(QuerySession session,
                                 QueryMessage aiMessage,
                                 AiAnswerResponse response,
                                 long startTime) {
        AIAnswer aiAnswer = new AIAnswer();
        aiAnswer.setSession(session);
        aiAnswer.setQueryMessage(aiMessage);
        aiAnswer.setExplanation(response.getAnalysis());

        if (response.getActionSteps() != null && !response.getActionSteps().isEmpty()) {
            aiAnswer.setActionSteps(String.join("\n", response.getActionSteps()));
        }

        aiAnswer.setWarningNote(response.getWarningNote());
        aiAnswer.setConfidenceLevel(response.getConfidenceLevel());
        aiAnswer.setProcessingTime((int) (System.currentTimeMillis() - startTime));
        aiAnswer.setStatus(AIAnswerStatus.GENERATED);
        aiAnswer.setOwnerData(response.isOwnerData());
        aiAnswer.setCreatedAt(LocalDateTime.now());

        return aiAnswerRepository.save(aiAnswer);
    }

    public QueryMessage saveAssistantMessage(QuerySession session,
                                             AiAnswerResponse response,
                                             List<AiAnswerCitationResponse> citations,
                                             List<SimilarCaseResponse> similarCases) {
        String content = buildFullContent(response, citations, similarCases);

        QueryMessage message = new QueryMessage();
        message.setSession(session);
        message.setSender(MessageSender.AI);
        message.setContent(content);
        message.setCreatedAt(LocalDateTime.now());

        return messageRepository.save(message);
    }

    public String buildFullContent(AiAnswerResponse response,
                                   List<AiAnswerCitationResponse> enrichedCitations,
                                   List<SimilarCaseResponse> similarCases) {
        StringBuilder content = new StringBuilder();

        if (response.getAnalysis() != null) {
            content.append(response.getAnalysis());
        }

        if (similarCases != null && !similarCases.isEmpty()) {
            content.append("\n\n--- TÌNH HUỐNG TƯƠNG TỰ ---\n");
            for (SimilarCaseResponse item : similarCases) {
                content.append(item.getTitle()).append("\n");
                if (item.getReference() != null)
                    content.append("Liên quan: ").append(item.getReference()).append("\n");
                if (item.getDescription() != null)
                    content.append("Mô tả: ").append(item.getDescription()).append("\n");
                content.append("\n");
            }
        }

        if (response.getActionSteps() != null && !response.getActionSteps().isEmpty()) {
            content.append("\n--- CÁC BƯỚC THỰC HIỆN ---\n");
            for (String step : response.getActionSteps()) {
                content.append(step).append("\n");
            }
        }

        if (response.getWarningNote() != null && !response.getWarningNote().isEmpty()) {
            content.append("\n--- LƯU Ý QUAN TRỌNG ---\n").append(response.getWarningNote()).append("\n");
        }

        if (enrichedCitations != null && !enrichedCitations.isEmpty()) {
            content.append("\n--- TRÍCH DẪN PHÁP LÝ ---\n");
            for (AiAnswerCitationResponse citation : enrichedCitations) {
                content.append("Điều ").append(citation.getLegalArticleNumber());
                if (citation.getLegalClauseNumber() != null) {
                    content.append(", Khoản ").append(citation.getLegalClauseNumber());
                }
                content.append("\n");
                if (citation.getQuote() != null) {
                    content.append(citation.getQuote()).append("\n");
                }
                content.append("\n");
            }
        }

        return content.toString();
    }

    public AIAnswer saveAIAnswerFromCache(QuerySession session,
                                          QueryMessage aiMessage,
                                          AIAnswer cached,
                                          long startTime) {
        AIAnswer newAnswer = new AIAnswer();
        newAnswer.setSession(session);
        newAnswer.setQueryMessage(aiMessage);
        newAnswer.setExplanation(cached.getExplanation());
        newAnswer.setActionSteps(cached.getActionSteps());
        newAnswer.setWarningNote(cached.getWarningNote());
        newAnswer.setConfidenceLevel(cached.getConfidenceLevel());
        newAnswer.setProcessingTime((int) (System.currentTimeMillis() - startTime));
        newAnswer.setStatus(AIAnswerStatus.GENERATED);
        newAnswer.setOwnerData(true);
        newAnswer.setCreatedAt(LocalDateTime.now());

        return aiAnswerRepository.save(newAnswer);
    }

    public void deleteOldAssistantMessage(QuerySession session, Long userMessageId) {
        List<QueryMessage> messages =
                messageRepository.findBySession_IdOrderByCreatedAtAsc(session.getId());

        boolean found = false;
        for (QueryMessage msg : messages) {
            if (msg.getId().equals(userMessageId)) {
                found = true;
                continue;
            }
            if (found && msg.getSender() == MessageSender.AI) {
                aiAnswerRepository.deleteByQueryMessage_Id(msg.getId());
                messageRepository.delete(msg);
                break;
            }
        }
    }

    public AiAnswerResponse buildFullResponse(AIAnswer aiAnswer,
                                              QuerySession session,
                                              AiAnswerResponse aiResponse,
                                              List<AiAnswerCitationResponse> enrichedCitations,
                                              long startTime,
                                              Long userMessageId) {
        QueryMessage queryMessage = messageRepository.findByAiAnswer_Id(aiAnswer.getId());
        return AiAnswerResponse.builder()
                .id(queryMessage.getId())
                .sessionId(session.getId())
                .userMessageId(userMessageId)
                .analysis(aiResponse.getAnalysis())
                .similarCases(aiResponse.getSimilarCases())
                .actionSteps(aiResponse.getActionSteps())
                .warningNote(aiResponse.getWarningNote())
                .citations(enrichedCitations)
                .confidenceLevel(aiResponse.getConfidenceLevel())
                .processingTime((int) (System.currentTimeMillis() - startTime))
                .status("GENERATED")
                .ownerData(aiResponse.isOwnerData())
                .createdAt(aiAnswer.getCreatedAt())
                .build();
    }

    public AiAnswerResponse buildAiAnswerResponseFromCache(AIAnswer cached,
                                                           List<SimilarCaseResponse> similarCases) {
        List<String> actionSteps = new ArrayList<>();
        if (cached.getActionSteps() != null && !cached.getActionSteps().isBlank()) {
            actionSteps = Arrays.asList(cached.getActionSteps().split("\n"));
        }

        return AiAnswerResponse.builder()
                .analysis(cached.getExplanation())
                .actionSteps(actionSteps)
                .warningNote(cached.getWarningNote())
                .confidenceLevel(cached.getConfidenceLevel())
                .similarCases(similarCases != null ? similarCases : List.of())
                .citations(List.of())
                .ownerData(true)
                .build();
    }
}