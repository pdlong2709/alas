package com.alas.backend.service.search;

import com.alas.backend.common.enums.AIAnswerStatus;
import com.alas.backend.common.enums.MessageSender;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.pinecone.PineconeMatch;
import com.alas.backend.service.pinecone.PineconeVectorService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class VectorSearchService {

    private final LegalArticleRepository articleRepo;
    private final LegalClauseRepository clauseRepo;
    private final LegalScenarioRepository scenarioRepo;
    private final PrecedentRepository precedentRepo;
    private final QueryMessageRepository queryMessageRepo;
    private final AIAnswerRepository aiAnswerRepo;

    private final DocumentHierarchyEnricher hierarchyEnricher;

    private final PineconeVectorService pineconeVectorService;

    @Value("${vector-db.similarity-threshold}")
    private double similarityThreshold;

    @Value("${vector-db.cache-similarity-threshold}")
    private double cacheSimilarityThreshold;

    @Value("${vector-db.max-results.articles}")
    private int maxArticles;

    @Value("${vector-db.max-results.clauses}")
    private int maxClauses;

    @Value("${vector-db.max-results.scenarios}")
    private int maxScenarios;

    @Value("${vector-db.max-results.precedents}")
    private int maxPrecedents;

    @Value("${vector-db.search-timeout-seconds}")
    private int searchTimeoutSeconds;

    @Value("${pinecone.index-names.articles}")
    private String articlesNamespace;

    @Value("${pinecone.index-names.clauses}")
    private String clausesNamespace;

    @Value("${pinecone.index-names.scenarios}")
    private String scenariosNamespace;

    @Value("${pinecone.index-names.precedents}")
    private String precedentsNamespace;

    @Value("${pinecone.index-names.user-messages}")
    private String userMessagesNamespace;

    private final ExecutorService executor = Executors.newFixedThreadPool(4);

    private static final Pattern POINT_PATTERN = Pattern.compile("^\\d+\\.[a-z]$");

    @Transactional(readOnly = true)
    public Optional<AIAnswer> findCachedAnswer(List<Double> queryEmbedding) {
        if (queryEmbedding == null || queryEmbedding.isEmpty()) {
            return Optional.empty();
        }
        try {
            List<PineconeMatch> matches = pineconeVectorService.query(
                    userMessagesNamespace, queryEmbedding, 3);

            if (matches.isEmpty()) return Optional.empty();

            PineconeMatch bestMatch = null;
            double bestScore = cacheSimilarityThreshold;

            for (PineconeMatch match : matches) {
                if (match != null && match.getScore() >= bestScore) {
                    bestScore = match.getScore();
                    bestMatch = match;
                }
            }

            if (bestMatch == null) return Optional.empty();

            Long messageId = parseLong(bestMatch.getId());
            if (messageId == null) return Optional.empty();

            Optional<QueryMessage> msgOpt = queryMessageRepo.findById(messageId);
            if (!msgOpt.isPresent()) return Optional.empty();

            QueryMessage msg = msgOpt.get();
            return findReviewedAnswerAfterMessage(msg.getId(), msg.getSession().getId());

        } catch (Exception e) {
            return Optional.empty();
        }
    }

    public Optional<AIAnswer> findReviewedAnswerAfterMessage(Long userMessageId, Long sessionId) {
        if (userMessageId == null || sessionId == null) return Optional.empty();

        try {
            List<QueryMessage> sessionMessages = queryMessageRepo
                    .findBySession_IdOrderByCreatedAtAsc(sessionId);

            boolean foundUserMessage = false;
            for (QueryMessage message : sessionMessages) {
                if (message.getId().equals(userMessageId)) {
                    foundUserMessage = true;
                    continue;
                }
                if (!foundUserMessage) continue;
                if (message.getSender() == MessageSender.USER) break;
                if (message.getSender() == MessageSender.AI) {
                    AIAnswer answer = aiAnswerRepo.findByQueryMessage_Id(message.getId());
                    if (answer != null && answer.getStatus() == AIAnswerStatus.REVIEWED) {
                        return Optional.of(answer);
                    }
                }
            }
            return Optional.empty();
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    public SearchResults searchAll(List<Double> queryEmbedding) {
        long startTime = System.currentTimeMillis();

        if (queryEmbedding == null || queryEmbedding.isEmpty()) {
            return SearchResults.builder().build();
        }

        CompletableFuture<List<LegalArticle>> articlesFuture =
                CompletableFuture.supplyAsync(() -> searchArticles(queryEmbedding), executor);

        CompletableFuture<List<LegalClause>> clausesFuture =
                CompletableFuture.supplyAsync(() -> searchClauses(queryEmbedding), executor);

        CompletableFuture<List<LegalScenario>> scenariosFuture =
                CompletableFuture.supplyAsync(() -> searchScenarios(queryEmbedding), executor);

        CompletableFuture<List<Precedent>> precedentsFuture =
                CompletableFuture.supplyAsync(() -> searchPrecedents(queryEmbedding), executor);

        try {
            CompletableFuture.allOf(articlesFuture, clausesFuture, scenariosFuture, precedentsFuture)
                    .get(searchTimeoutSeconds, TimeUnit.SECONDS);

            List<LegalArticle> articles = articlesFuture.getNow(new ArrayList<>());
            List<LegalClause> clauses = clausesFuture.getNow(new ArrayList<>());
            List<LegalScenario> scenarios = scenariosFuture.getNow(new ArrayList<>());
            List<Precedent> precedents = precedentsFuture.getNow(new ArrayList<>());

            List<LegalClause> filteredClauses = filterOutPoints(clauses);

            Set<Long> foundArticleIds = new HashSet<>();
            for (LegalArticle article : articles) {
                if (article != null && article.getId() != null) {
                    foundArticleIds.add(article.getId());
                }
            }

            Map<Long, LegalArticle> uniqueArticlesMap = new LinkedHashMap<>();

            for (LegalClause clause : filteredClauses) {
                if (clause == null) continue;

                LegalArticle article = clause.getArticle();
                if (article == null) continue;

                Long articleId = article.getId();
                if (articleId == null) continue;

                if (foundArticleIds.contains(articleId)) continue;

                if (!uniqueArticlesMap.containsKey(articleId)) {
                    uniqueArticlesMap.put(articleId, article);
                }

                if (uniqueArticlesMap.size() >= 10) break;
            }

            List<LegalArticle> missingArticles = new ArrayList<>(uniqueArticlesMap.values());

            if (!missingArticles.isEmpty()) {
                articles.addAll(missingArticles);
            }

            List<HierarchyEnrichedArticle> enrichedArticles = hierarchyEnricher.enrich(articles);

            long totalTime = System.currentTimeMillis() - startTime;

            return SearchResults.builder()
                    .articles(articles)
                    .clauses(filteredClauses)
                    .scenarios(scenarios)
                    .precedents(precedents)
                    .enrichedArticles(enrichedArticles)
                    .searchTimeMs(totalTime)
                    .build();

        } catch (Exception e) {
            return SearchResults.builder().build();
        }
    }

    private List<LegalClause> filterOutPoints(List<LegalClause> clauses) {
        if (clauses == null || clauses.isEmpty()) {
            return new ArrayList<>();
        }

        List<LegalClause> result = new ArrayList<>();
        for (LegalClause clause : clauses) {
            if (clause != null && !isPoint(clause)) {
                result.add(clause);
            }
        }
        return result;
    }

    private boolean isPoint(LegalClause clause) {
        if (clause == null || clause.getClauseNumber() == null) {
            return false;
        }
        return POINT_PATTERN.matcher(clause.getClauseNumber()).matches();
    }

    private List<LegalArticle> searchArticles(List<Double> queryEmbedding) {
        int fetchSize = maxArticles * 3;
        List<PineconeMatch> matches = pineconeVectorService.query(
                articlesNamespace, queryEmbedding, fetchSize);

        List<Long> ids = extractIdsWithoutLimit(matches);
        if (ids.isEmpty()) return new ArrayList<>();

        List<LegalArticle> articles = articleRepo.findAllById(ids);
        List<LegalArticle> sorted = sortByScore(articles, matches);

        return applyDocumentDiversity(sorted, maxArticles);
    }

    private List<Long> extractIdsWithoutLimit(List<PineconeMatch> matches) {
        List<Long> result = new ArrayList<>();

        if (matches == null) {
            return result;
        }

        for (PineconeMatch match : matches) {
            if (match == null) continue;

            if (match.getScore() < similarityThreshold) continue;

            Long id = parseLong(match.getId());

            if (id != null) {
                result.add(id);
            }
        }

        return result;
    }

    private List<LegalClause> searchClauses(List<Double> queryEmbedding) {
        List<PineconeMatch> matches = pineconeVectorService.query(
                clausesNamespace, queryEmbedding, maxClauses * 3);

        List<Long> ids = extractIdsWithoutLimit(matches);
        if (ids.isEmpty()) return new ArrayList<>();

        List<LegalClause> clauses = clauseRepo.findAllByIdWithDocument(ids);
        List<LegalClause> sorted = sortByScore(clauses, matches);

        return applyClauseDiversity(sorted, maxClauses);
    }

    private List<LegalScenario> searchScenarios(List<Double> queryEmbedding) {
        List<PineconeMatch> matches = pineconeVectorService.query(
                scenariosNamespace, queryEmbedding, maxScenarios * 2);
        List<Long> ids = extractIds(matches, maxScenarios);
        if (ids.isEmpty()) return new ArrayList<>();
        List<LegalScenario> scenarios = scenarioRepo.findAllById(ids);
        return sortByScore(scenarios, matches);
    }

    private List<Precedent> searchPrecedents(List<Double> queryEmbedding) {
        List<PineconeMatch> matches = pineconeVectorService.query(
                precedentsNamespace, queryEmbedding, maxPrecedents * 2);
        List<Long> ids = extractIds(matches, maxPrecedents);
        if (ids.isEmpty()) return new ArrayList<>();
        List<Precedent> precedents = precedentRepo.findAllById(ids);
        return sortByScore(precedents, matches);
    }

    private List<LegalArticle> applyDocumentDiversity(List<LegalArticle> sorted, int maxResults) {
        int maxPerDocument = Math.max(1, (int) Math.ceil(maxResults / 2.0));
        Map<Long, Integer> documentCount = new LinkedHashMap<>();
        List<LegalArticle> result = new ArrayList<>();

        for (LegalArticle article : sorted) {
            if (result.size() >= maxResults) break;
            Long docId = articleRepo.findDocumentIdByArticleId(article.getId());
            if (docId == null) {
                result.add(article);
                continue;
            }
            int count = documentCount.getOrDefault(docId, 0);
            if (count < maxPerDocument) {
                result.add(article);
                documentCount.put(docId, count + 1);
            }
        }

        if (result.size() < maxResults) {
            for (LegalArticle article : sorted) {
                if (result.size() >= maxResults) break;
                if (!result.contains(article)) {
                    result.add(article);
                }
            }
        }

        return result;
    }

    private List<LegalClause> applyClauseDiversity(List<LegalClause> sorted, int maxResults) {
        int maxPerDocument = Math.max(1, (int) Math.ceil(maxResults / 2.0));
        Map<Long, Integer> documentCount = new LinkedHashMap<>();
        List<LegalClause> result = new ArrayList<>();

        for (LegalClause clause : sorted) {
            if (result.size() >= maxResults) break;
            Long docId = clauseRepo.findDocumentIdByClauseId(clause.getId());
            if (docId == null) {
                result.add(clause);
                continue;
            }
            int count = documentCount.getOrDefault(docId, 0);
            if (count < maxPerDocument) {
                result.add(clause);
                documentCount.put(docId, count + 1);
            }
        }

        if (result.size() < maxResults) {
            for (LegalClause clause : sorted) {
                if (result.size() >= maxResults) break;
                if (!result.contains(clause)) {
                    result.add(clause);
                }
            }
        }

        return result;
    }

    private List<Long> extractIds(List<PineconeMatch> matches, int limit) {
        List<Long> result = new ArrayList<>();

        if (matches == null) {
            return result;
        }

        int count = 0;
        for (PineconeMatch match : matches) {
            if (count >= limit) break;
            if (match == null) continue;
            if (match.getScore() < similarityThreshold) continue;

            Long id = parseLong(match.getId());
            if (id != null) {
                result.add(id);
                count++;
            }
        }

        return result;
    }

    private Long parseLong(String id) {
        try {
            return Long.parseLong(id);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private <T> List<T> sortByScore(List<T> entities, List<PineconeMatch> matches) {
        Map<Long, Double> scoreMap = new HashMap<>();
        for (PineconeMatch match : matches) {
            Long id = parseLong(match.getId());
            if (id != null) {
                scoreMap.put(id, match.getScore());
            }
        }

        List<T> sorted = new ArrayList<>(entities);
        for (int i = 0; i < sorted.size() - 1; i++) {
            for (int j = i + 1; j < sorted.size(); j++) {
                Double scoreI = scoreMap.getOrDefault(getId(sorted.get(i)), 0.0);
                Double scoreJ = scoreMap.getOrDefault(getId(sorted.get(j)), 0.0);
                if (scoreI < scoreJ) {
                    T temp = sorted.get(i);
                    sorted.set(i, sorted.get(j));
                    sorted.set(j, temp);
                }
            }
        }

        return sorted;
    }

    private Long getId(Object entity) {
        if (entity instanceof LegalArticle) {
            return ((LegalArticle) entity).getId();
        }
        if (entity instanceof LegalClause) {
            return ((LegalClause) entity).getId();
        }
        if (entity instanceof LegalScenario) {
            return ((LegalScenario) entity).getId();
        }
        if (entity instanceof Precedent) {
            return ((Precedent) entity).getId();
        }
        return null;
    }
}