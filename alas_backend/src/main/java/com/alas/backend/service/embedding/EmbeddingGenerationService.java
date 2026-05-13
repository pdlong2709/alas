package com.alas.backend.service.embedding;

import com.alas.backend.common.enums.AIAnswerStatus;
import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.MessageSender;
import com.alas.backend.common.enums.PrecedentStatus;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.pinecone.PineconeVectorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Service
@RequiredArgsConstructor
public class EmbeddingGenerationService {

    private final LegalArticleRepository articleRepository;
    private final LegalClauseRepository clauseRepository;
    private final LegalScenarioRepository scenarioRepository;
    private final PrecedentRepository precedentRepository;
    private final AIAnswerRepository aiAnswerRepository;
    private final QueryMessageRepository queryMessageRepository;
    private final LegalDocumentRepository legalDocumentRepository;

    private final HuggingFaceEmbeddingService embeddingService;
    private final PineconeVectorService pineconeVectorService;

    @Value("${pinecone.index-names.articles}")
    private String articlesNs;

    @Value("${pinecone.index-names.clauses}")
    private String clausesNs;

    @Value("${pinecone.index-names.scenarios}")
    private String scenariosNs;

    @Value("${pinecone.index-names.precedents}")
    private String precedentsNs;

    @Value("${pinecone.index-names.user-messages}")
    private String userMessagesNs;

    @Value("${embedding.batch.size}")
    private int batchSize;

    @Value("${embedding.batch.delay-ms}")
    private long batchDelayMs;

    private final ExecutorService executor = Executors.newFixedThreadPool(4);

    @Transactional(readOnly = true)
    public void generateAllEmbeddings() {
        CompletableFuture<Void> task1 = CompletableFuture.runAsync(this::generateArticleEmbeddings, executor);
        CompletableFuture<Void> task2 = CompletableFuture.runAsync(this::generateClauseEmbeddings, executor);
        CompletableFuture<Void> task3 = CompletableFuture.runAsync(this::generateScenarioEmbeddings, executor);
        CompletableFuture<Void> task4 = CompletableFuture.runAsync(this::generatePrecedentEmbeddings, executor);
        CompletableFuture<Void> task5 = CompletableFuture.runAsync(this::generateQueryMessageEmbeddings, executor);
        CompletableFuture<Void> task6 = CompletableFuture.runAsync(this::generateAIAnswerEmbeddings, executor);

        CompletableFuture.allOf(task1, task2, task3, task4, task5, task6).join();
    }

    public void generateArticleEmbeddings() {
        List<LegalArticle> articles = articleRepository.findArticlesNotSyncedToPinecone(DocumentStatus.VALID);
        if (articles.isEmpty()) {
            return;
        }

        for (int i = 0; i < articles.size(); i += batchSize) {
            int end = Math.min(i + batchSize, articles.size());
            List<LegalArticle> batch = articles.subList(i, end);

            List<String> texts = new ArrayList<>();
            for (LegalArticle article : batch) {
                texts.add(buildArticleText(article));
            }

            List<List<Double>> embeddings = embeddingService.createEmbeddings(texts);

            List<Map<String, Object>> vectors = new ArrayList<>();
            List<LegalArticle> successArticles = new ArrayList<>();

            for (int j = 0; j < batch.size(); j++) {
                if (j < embeddings.size() && !embeddings.get(j).isEmpty()) {
                    LegalArticle article = batch.get(j);
                    Map<String, Object> vector = new HashMap<>();
                    vector.put("id", article.getId().toString());
                    vector.put("values", embeddings.get(j));

                    Map<String, Object> metadata = new HashMap<>();
                    metadata.put("type", "article");
                    metadata.put("number", article.getArticleNumber());
                    metadata.put("title", article.getTitle() != null ? article.getTitle() : "");

                    Long docId = articleRepository.findDocumentIdByArticleId(article.getId());
                    if (docId != null) {
                        LegalDocument doc = legalDocumentRepository.findById(docId).orElse(null);
                        if (doc != null) {
                            metadata.put("documentType", doc.getDocumentType().name());
                            metadata.put("documentCode", doc.getDocumentCode());
                            metadata.put("documentId", docId.toString());
                        }
                    }
                    vector.put("metadata", metadata);
                    vectors.add(vector);
                    successArticles.add(article);
                }
            }

            if (!vectors.isEmpty()) {
                try {
                    pineconeVectorService.upsertBatch(articlesNs, vectors);

                    for (LegalArticle article : successArticles) {
                        article.setSyncedToPinecone(true);
                        articleRepository.save(article);
                    }
                } catch (Exception e) {
                }
            }

            try {
                Thread.sleep(batchDelayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void generateClauseEmbeddings() {
        List<LegalClause> clauses = clauseRepository.findClausesNotSyncedToPinecone(DocumentStatus.VALID);

        if (clauses.isEmpty()) {
            return;
        }

        for (int i = 0; i < clauses.size(); i += batchSize) {
            int end = Math.min(i + batchSize, clauses.size());
            List<LegalClause> batch = clauses.subList(i, end);

            List<String> texts = new ArrayList<>();
            for (LegalClause clause : batch) {
                texts.add(buildClauseText(clause));
            }

            List<List<Double>> embeddings = embeddingService.createEmbeddings(texts);

            List<Map<String, Object>> vectors = new ArrayList<>();
            List<LegalClause> successClauses = new ArrayList<>();

            for (int j = 0; j < batch.size(); j++) {
                if (j < embeddings.size() && !embeddings.get(j).isEmpty()) {
                    LegalClause clause = batch.get(j);
                    Map<String, Object> vector = new HashMap<>();
                    vector.put("id", clause.getId().toString());
                    vector.put("values", embeddings.get(j));

                    Map<String, Object> metadata = new HashMap<>();
                    metadata.put("type", "clause");
                    metadata.put("articleNumber", clause.getArticle() != null ? clause.getArticle().getArticleNumber() : null);
                    metadata.put("clauseNumber", clause.getClauseNumber());

                    Long docId = clauseRepository.findDocumentIdByClauseId(clause.getId());
                    if (docId != null) {
                        LegalDocument doc = legalDocumentRepository.findById(docId).orElse(null);
                        if (doc != null) {
                            metadata.put("documentType", doc.getDocumentType().name());
                            metadata.put("documentCode", doc.getDocumentCode());
                            metadata.put("documentId", docId.toString());
                        }
                    }
                    vector.put("metadata", metadata);
                    vectors.add(vector);
                    successClauses.add(clause);
                }
            }

            if (!vectors.isEmpty()) {
                try {
                    pineconeVectorService.upsertBatch(clausesNs, vectors);

                    for (LegalClause clause : successClauses) {
                        clause.setSyncedToPinecone(true);
                        clauseRepository.save(clause);
                    }
                } catch (Exception e) {
                    throw new BusinessException(ErrorCode.INTERNAL_ERROR);
                }
            }

            try {
                Thread.sleep(batchDelayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void generateScenarioEmbeddings() {
        List<LegalScenario> scenarios = scenarioRepository.findScenariosNotSyncedToPinecone();

        if (scenarios.isEmpty()) {
            return;
        }

        for (int i = 0; i < scenarios.size(); i += batchSize) {
            int end = Math.min(i + batchSize, scenarios.size());
            List<LegalScenario> batch = scenarios.subList(i, end);

            List<String> texts = new ArrayList<>();
            for (LegalScenario scenario : batch) {
                texts.add(buildScenarioText(scenario));
            }

            List<List<Double>> embeddings = embeddingService.createEmbeddings(texts);

            List<Map<String, Object>> vectors = new ArrayList<>();
            List<LegalScenario> successScenarios = new ArrayList<>();

            for (int j = 0; j < batch.size(); j++) {
                if (j < embeddings.size() && !embeddings.get(j).isEmpty()) {
                    LegalScenario scenario = batch.get(j);
                    Map<String, Object> vector = new HashMap<>();
                    vector.put("id", scenario.getId().toString());
                    vector.put("values", embeddings.get(j));

                    Map<String, Object> metadata = new HashMap<>();
                    metadata.put("type", "scenario");
                    metadata.put("title", scenario.getTitle());
                    vector.put("metadata", metadata);

                    vectors.add(vector);
                    successScenarios.add(scenario);
                }
            }

            if (!vectors.isEmpty()) {
                try {
                    pineconeVectorService.upsertBatch(scenariosNs, vectors);

                    for (LegalScenario scenario : successScenarios) {
                        scenario.setSyncedToPinecone(true);
                        scenarioRepository.save(scenario);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            try {
                Thread.sleep(batchDelayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void generatePrecedentEmbeddings() {
        List<Precedent> precedents = precedentRepository.findPrecedentsNotSyncedToPinecone(PrecedentStatus.VALID);

        if (precedents.isEmpty()) {
            return;
        }

        for (int i = 0; i < precedents.size(); i += batchSize) {
            int end = Math.min(i + batchSize, precedents.size());
            List<Precedent> batch = precedents.subList(i, end);

            List<String> texts = new ArrayList<>();
            for (Precedent precedent : batch) {
                texts.add(buildPrecedentText(precedent));
            }

            List<List<Double>> embeddings = embeddingService.createEmbeddings(texts);

            List<Map<String, Object>> vectors = new ArrayList<>();
            List<Precedent> successPrecedents = new ArrayList<>();

            for (int j = 0; j < batch.size(); j++) {
                if (j < embeddings.size() && !embeddings.get(j).isEmpty()) {
                    Precedent precedent = batch.get(j);
                    Map<String, Object> vector = new HashMap<>();
                    vector.put("id", precedent.getId().toString());
                    vector.put("values", embeddings.get(j));

                    Map<String, Object> metadata = new HashMap<>();
                    metadata.put("type", "precedent");
                    metadata.put("number", precedent.getPrecedentNumber());
                    vector.put("metadata", metadata);

                    vectors.add(vector);
                    successPrecedents.add(precedent);
                }
            }

            if (!vectors.isEmpty()) {
                try {
                    pineconeVectorService.upsertBatch(precedentsNs, vectors);

                    for (Precedent precedent : successPrecedents) {
                        precedent.setSyncedToPinecone(true);
                        precedentRepository.save(precedent);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            try {
                Thread.sleep(batchDelayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void generateQueryMessageEmbeddings() {
        List<QueryMessage> messages = queryMessageRepository.findMessagesNotSyncedToPinecone(MessageSender.USER);

        if (messages.isEmpty()) {
            return;
        }

        for (int i = 0; i < messages.size(); i += batchSize) {
            int end = Math.min(i + batchSize, messages.size());
            List<QueryMessage> batch = messages.subList(i, end);

            List<String> texts = new ArrayList<>();
            for (QueryMessage message : batch) {
                texts.add(message.getContent());
            }

            List<List<Double>> embeddings = embeddingService.createEmbeddings(texts);

            List<Map<String, Object>> vectors = new ArrayList<>();
            List<QueryMessage> successMessages = new ArrayList<>();

            for (int j = 0; j < batch.size(); j++) {
                if (j < embeddings.size() && !embeddings.get(j).isEmpty()) {
                    QueryMessage message = batch.get(j);
                    Map<String, Object> vector = new HashMap<>();
                    vector.put("id", message.getId().toString());
                    vector.put("values", embeddings.get(j));

                    Map<String, Object> metadata = new HashMap<>();
                    metadata.put("type", "user-message");
                    vector.put("metadata", metadata);

                    vectors.add(vector);
                    successMessages.add(message);
                }
            }

            if (!vectors.isEmpty()) {
                try {
                    pineconeVectorService.upsertBatch(userMessagesNs, vectors);

                    for (QueryMessage message : successMessages) {
                        message.setSyncedToPinecone(true);
                        queryMessageRepository.save(message);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            try {
                Thread.sleep(batchDelayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void generateAIAnswerEmbeddings() {
        List<AIAnswer> answers = aiAnswerRepository.findAnswersNotSyncedToPinecone(AIAnswerStatus.REVIEWED);

        if (answers.isEmpty()) {
            return;
        }

        for (int i = 0; i < answers.size(); i += batchSize) {
            int end = Math.min(i + batchSize, answers.size());
            List<AIAnswer> batch = answers.subList(i, end);

            List<String> texts = new ArrayList<>();
            for (AIAnswer answer : batch) {
                texts.add(buildAIAnswerText(answer));
            }

            List<List<Double>> embeddings = embeddingService.createEmbeddings(texts);

            List<Map<String, Object>> vectors = new ArrayList<>();
            List<AIAnswer> successAnswers = new ArrayList<>();

            for (int j = 0; j < batch.size(); j++) {
                if (j < embeddings.size() && !embeddings.get(j).isEmpty()) {
                    AIAnswer answer = batch.get(j);
                    Map<String, Object> vector = new HashMap<>();
                    vector.put("id", answer.getId().toString());
                    vector.put("values", embeddings.get(j));

                    Map<String, Object> metadata = new HashMap<>();
                    metadata.put("type", "ai-answer");
                    vector.put("metadata", metadata);

                    vectors.add(vector);
                    successAnswers.add(answer);
                }
            }

            if (!vectors.isEmpty()) {
                try {
                    pineconeVectorService.upsertBatch("ai-answers", vectors);

                    for (AIAnswer answer : successAnswers) {
                        answer.setSyncedToPinecone(true);
                        aiAnswerRepository.save(answer);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            try {
                Thread.sleep(batchDelayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void upsertSingleAIAnswer(AIAnswer aiAnswer) {
        try {
            String text = buildAIAnswerText(aiAnswer);
            List<Double> embedding = embeddingService.createEmbedding(text);

            if (embedding.isEmpty()) {
                return;
            }

            Map<String, Object> metadata = new HashMap<>();
            metadata.put("type", "ai-answer");

            pineconeVectorService.upsert("ai-answers", aiAnswer.getId().toString(), embedding, metadata);

            aiAnswer.setSyncedToPinecone(true);
            aiAnswerRepository.save(aiAnswer);

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void upsertSingleQueryMessage(QueryMessage queryMessage) {
        try {
            String content = queryMessage.getContent();
            if (content == null || content.isEmpty()) {
                return;
            }

            List<Double> embedding = embeddingService.createQueryEmbedding(content);

            if (embedding == null || embedding.isEmpty()) {
                return;
            }

            Map<String, Object> metadata = new HashMap<>();
            metadata.put("type", "user-message");
            metadata.put("content", content.length() > 500 ? content.substring(0, 500) : content);
            metadata.put("sessionId", queryMessage.getSession() != null ? queryMessage.getSession().getId() : null);

            pineconeVectorService.upsert(userMessagesNs, queryMessage.getId().toString(), embedding, metadata);

            queryMessage.setSyncedToPinecone(true);
            queryMessageRepository.save(queryMessage);


        } catch (Exception e) {
        }
    }

    private String buildArticleText(LegalArticle article) {
        String result = "Điều " + article.getArticleNumber() + ": ";
        if (article.getTitle() != null) {
            result = result + article.getTitle() + "\n";
        }
        if (article.getContent() != null) {
            result = result + article.getContent();
        }
        return result.trim();
    }

    private String buildClauseText(LegalClause clause) {
        String result = "";
        if (clause.getArticle() != null) {
            result = "Điều " + clause.getArticle().getArticleNumber() + ": ";
            if (clause.getArticle().getTitle() != null) {
                result = result + clause.getArticle().getTitle() + "\n";
            }
        }
        result = result + "Khoản " + clause.getClauseNumber() + ": ";
        result = result + clause.getContent();
        return result.trim();
    }

    private String buildScenarioText(LegalScenario scenario) {
        return "Tình huống: " + scenario.getTitle() + "\n" +
                "Mô tả: " + scenario.getSituationDescription() + "\n" +
                "Câu hỏi: " + scenario.getLegalQuestion() + "\n" +
                "Phân tích: " + scenario.getLegalAnalysis() + "\n" +
                "Giải pháp: " + scenario.getAnswer();
    }

    private String buildPrecedentText(Precedent precedent) {
        return "Án lệ số: " + precedent.getPrecedentNumber() + "\n" +
                "Tiêu đề: " + precedent.getTitle() + "\n" +
                "Tóm tắt: " + precedent.getSummary() + "\n" +
                "Nội dung: " + precedent.getContent() + "\n" +
                "Phân tích: " + precedent.getLegalAnalysis();
    }

    private String buildAIAnswerText(AIAnswer answer) {
        String result = "Câu trả lời pháp lý đã được kiểm duyệt:\n\n";
        if (answer.getExplanation() != null) {
            result = result + "Nội dung: " + answer.getExplanation() + "\n\n";
        }
        if (answer.getActionSteps() != null) {
            result = result + "Các bước: " + answer.getActionSteps() + "\n\n";
        }
        if (answer.getWarningNote() != null) {
            result = result + "Lưu ý: " + answer.getWarningNote() + "\n\n";
        }
        return result.trim();
    }
}