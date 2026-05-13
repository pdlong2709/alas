package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.MessageSender;
import com.alas.backend.dto.request.aiRequest.AiRequest;
import com.alas.backend.dto.request.aiRequest.RegenerateMessageRequest;
import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.model.*;
import com.alas.backend.repository.AiAnswerCitationRepository;
import com.alas.backend.repository.QueryMessageRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.AIService;
import com.alas.backend.service.embedding.EmbeddingGenerationService;
import com.alas.backend.service.embedding.HuggingFaceEmbeddingService;
import com.alas.backend.service.helper.*;
import com.alas.backend.service.search.SearchResults;
import com.alas.backend.service.search.VectorSearchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class AiServiceImpl implements AIService {

    private final UserRepository userRepository;
    private final AiAnswerCitationRepository citationRepository;
    private final QueryMessageRepository queryMessageRepository;

    private final HuggingFaceEmbeddingService embeddingService;
    private final VectorSearchService vectorSearchService;
    private final EmbeddingGenerationService embeddingGenerationService;

    private final SessionHelper sessionHelper;
    private final CitationHelper citationHelper;
    private final MessageHelper messageHelper;
    private final NotificationHelper notificationHelper;
    private final ValidationHelper validationHelper;
    private final GeminiHelper geminiHelper;
    private final SimilarCaseHelper similarCaseHelper;
    private final ChatHistoryHelper chatHistoryHelper;

    @Override
    public AiAnswerResponse ask(AiRequest request) {
        long startTime = System.currentTimeMillis();

        try {
            validationHelper.validateAiRequest(request);

            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

            QuerySession session = sessionHelper.getOrCreateSession(request.getSessionId(), user);
            sessionHelper.validateSessionAccess(session, user);

            QueryMessage userMessage = sessionHelper.saveUserMessage(session, request.getQuestion());

            List<Double> questionEmbedding = embeddingService.createQueryEmbedding(request.getQuestion());

            log.info("Question Embedding: {}", questionEmbedding);

            embeddingGenerationService.upsertSingleQueryMessage(userMessage);

            Optional<AIAnswer> cachedAnswer = vectorSearchService.findCachedAnswer(
                    questionEmbedding);

            if (cachedAnswer.isPresent()) {
                return handleCachedAnswer(session, user, userMessage, cachedAnswer.get(), request.getQuestion(), startTime);
            }

            List<QueryMessage> chatHistory = chatHistoryHelper.getRecentHistory(session.getId());
            SearchResults searchResults = vectorSearchService.searchAll(questionEmbedding);

            AiAnswerResponse aiResponse = geminiHelper.processWithGemini(
                    request.getQuestion(), searchResults, chatHistory);

            List<SimilarCaseResponse> similarCases = similarCaseHelper.createSimilarCases(
                    searchResults.getScenarios(), searchResults.getPrecedents());
            aiResponse.setSimilarCases(similarCases);

            QueryMessage aiMessage = messageHelper.saveAssistantMessage(
                    session, aiResponse, new ArrayList<>(), similarCases);

            AIAnswer aiAnswer = messageHelper.saveAIAnswer(session, aiMessage, aiResponse, startTime);

            similarCaseHelper.saveSimilarCaseRelations(
                    aiAnswer, searchResults.getScenarios(), searchResults.getPrecedents());

            List<AiAnswerCitationResponse> enrichedCitations = new ArrayList<>();
            if (aiResponse.getCitations() != null && !aiResponse.getCitations().isEmpty()) {
                enrichedCitations = citationHelper.saveAndEnrichCitations(
                        aiAnswer,
                        aiResponse.getCitations());
                aiResponse.setCitations(enrichedCitations);

                String updatedContent = messageHelper.buildFullContent(
                        aiResponse, enrichedCitations, similarCases);
                aiMessage.setContent(updatedContent);
                queryMessageRepository.save(aiMessage);
            }

            sessionHelper.updateSessionMetadata(session, request.getQuestion(), aiResponse);
            notificationHelper.createNotification(user, request.getQuestion(), aiAnswer);

            return messageHelper.buildFullResponse(
                    aiAnswer, session, aiResponse, enrichedCitations, startTime, userMessage.getId());

        } catch (Exception e) {
            e.printStackTrace();
            throw new BusinessException(ErrorCode.INTERNAL_ERROR);
        }
    }

    private AiAnswerResponse handleCachedAnswer(QuerySession session,
                                                User user,
                                                QueryMessage userMessage,
                                                AIAnswer cached,
                                                String question,
                                                long startTime) {

        List<SimilarCaseResponse> similarCases =
                similarCaseHelper.loadSimilarCasesFromRelations(cached.getId());

        AiAnswerResponse cachedResponse = messageHelper.buildAiAnswerResponseFromCache(cached, similarCases);

        List<AiAnswerCitationResponse> citations = loadCitationsFromCache(cached);
        cachedResponse.setCitations(citations);

        QueryMessage aiMessage = messageHelper.saveAssistantMessage(
                session, cachedResponse, citations, similarCases);

        AIAnswer newAnswer = messageHelper.saveAIAnswerFromCache(session, aiMessage, cached, startTime);

        copySimilarCaseRelations(cached, newAnswer);

        saveCitationsForNewAnswer(newAnswer, cached);

        sessionHelper.updateSessionMetadata(session, question, cachedResponse);

        notificationHelper.createNotification(user, question, newAnswer);

        return messageHelper.buildFullResponse(
                newAnswer, session, cachedResponse, citations, startTime, userMessage.getId());
    }

    @Override
    public AiAnswerResponse reGenerateMessage(RegenerateMessageRequest request) {
        long startTime = System.currentTimeMillis();

        try {
            QueryMessage userMessage = queryMessageRepository.findById(request.getMessageId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_MESSAGE));

            if (userMessage.getSender() != MessageSender.USER) {
                throw new BusinessException(ErrorCode.ACCESS_DENIED);
            }

            QuerySession session = userMessage.getSession();
            String originalQuestion = userMessage.getContent();

            messageHelper.deleteOldAssistantMessage(session, userMessage.getId());

            List<Double> questionEmbedding = embeddingService.createQueryEmbedding(originalQuestion);

            userMessage.setSyncedToPinecone(false);
            queryMessageRepository.save(userMessage);

            embeddingGenerationService.upsertSingleQueryMessage(userMessage);

            Optional<AIAnswer> cachedAnswer = vectorSearchService.findCachedAnswer(
                    questionEmbedding);

            if (cachedAnswer.isPresent()) {
                return handleCachedAnswerForRegenerate(session, userMessage, cachedAnswer.get(), startTime);
            }

            List<QueryMessage> chatHistory = chatHistoryHelper.getHistoryBeforeMessage(
                    session.getId(), userMessage.getId());
            SearchResults searchResults = vectorSearchService.searchAll(questionEmbedding);

            AiAnswerResponse aiResponse = geminiHelper.processWithGemini(
                    originalQuestion, searchResults, chatHistory);

            List<SimilarCaseResponse> similarCases = similarCaseHelper.createSimilarCases(
                    searchResults.getScenarios(), searchResults.getPrecedents());
            aiResponse.setSimilarCases(similarCases);

            QueryMessage newAiMessage = messageHelper.saveAssistantMessage(
                    session, aiResponse, new ArrayList<>(), similarCases);

            AIAnswer newAiAnswer = messageHelper.saveAIAnswer(session, newAiMessage, aiResponse, startTime);

            similarCaseHelper.saveSimilarCaseRelations(
                    newAiAnswer, searchResults.getScenarios(), searchResults.getPrecedents());

            List<AiAnswerCitationResponse> enrichedCitations = new ArrayList<>();
            if (aiResponse.getCitations() != null && !aiResponse.getCitations().isEmpty()) {
                enrichedCitations = citationHelper.saveAndEnrichCitations(
                        newAiAnswer,
                        aiResponse.getCitations());
                aiResponse.setCitations(enrichedCitations);

                String updatedContent = messageHelper.buildFullContent(
                        aiResponse, enrichedCitations, similarCases);
                newAiMessage.setContent(updatedContent);
                queryMessageRepository.save(newAiMessage);
            }

            sessionHelper.updateSessionMetadata(session, originalQuestion, aiResponse);

            return messageHelper.buildFullResponse(
                    newAiAnswer, session, aiResponse, enrichedCitations, startTime, userMessage.getId());

        } catch (Exception e) {
            e.printStackTrace();
            throw new BusinessException(ErrorCode.INTERNAL_ERROR);
        }
    }

    private AiAnswerResponse handleCachedAnswerForRegenerate(QuerySession session,
                                                             QueryMessage userMessage,
                                                             AIAnswer cached,
                                                             long startTime) {

        List<SimilarCaseResponse> similarCases =
                similarCaseHelper.loadSimilarCasesFromRelations(cached.getId());

        AiAnswerResponse cachedResponse = messageHelper.buildAiAnswerResponseFromCache(cached, similarCases);

        List<AiAnswerCitationResponse> citations = loadCitationsFromCache(cached);
        cachedResponse.setCitations(citations);

        QueryMessage aiMessage = messageHelper.saveAssistantMessage(
                session, cachedResponse, citations, similarCases);

        AIAnswer newAnswer = messageHelper.saveAIAnswerFromCache(session, aiMessage, cached, startTime);

        copySimilarCaseRelations(cached, newAnswer);
        saveCitationsForNewAnswer(newAnswer, cached);

        sessionHelper.updateSessionMetadata(session, userMessage.getContent(), cachedResponse);

        return messageHelper.buildFullResponse(
                newAnswer, session, cachedResponse, citations, startTime, userMessage.getId());
    }

    private void copySimilarCaseRelations(AIAnswer source, AIAnswer target) {
        List<LegalScenario> scenarios = source.getAnswerScenarios().stream()
                .map(AIAnswerScenario::getScenario)
                .toList();

        List<Precedent> precedents = source.getAnswerPrecedents().stream()
                .map(AIAnswerPrecedent::getPrecedent)
                .toList();

        similarCaseHelper.saveSimilarCaseRelations(target, scenarios, precedents);
    }

    private void saveCitationsForNewAnswer(AIAnswer newAnswer, AIAnswer cachedAnswer) {
        if (cachedAnswer.getCitations() == null || cachedAnswer.getCitations().isEmpty()) {
            return;
        }

        List<AIAnswerCitation> newCitations = new ArrayList<>();
        for (AIAnswerCitation cachedCitation : cachedAnswer.getCitations()) {
            AIAnswerCitation newCitation = AIAnswerCitation.builder()
                    .aiAnswer(newAnswer)
                    .legalArticle(cachedCitation.getLegalArticle())
                    .legalClause(cachedCitation.getLegalClause())
                    .quote(cachedCitation.getQuote())
                    .build();
            newCitations.add(newCitation);
        }
        citationRepository.saveAll(newCitations);
    }

    private List<AiAnswerCitationResponse> loadCitationsFromCache(AIAnswer cachedAnswer) {
        if (cachedAnswer.getCitations() == null || cachedAnswer.getCitations().isEmpty()) {
            return new ArrayList<>();
        }

        return cachedAnswer.getCitations().stream()
                .map(citation -> AiAnswerCitationResponse.builder()
                        .aiAnswerId(cachedAnswer.getId())
                        .legalArticleNumber(citation.getLegalArticle() != null ?
                                citation.getLegalArticle().getArticleNumber() : null)
                        .legalClauseNumber(citation.getLegalClause() != null ?
                                citation.getLegalClause().getClauseNumber() : null)
                        .quote(citation.getQuote())
                        .build())
                .toList();
    }
}