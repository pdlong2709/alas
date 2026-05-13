package com.alas.backend.service.helper;

import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class SimilarCaseHelper {

    private final LegalScenarioRepository scenarioRepository;
    private final PrecedentRepository precedentRepository;
    private final AIAnswerScenarioRepository aiAnswerScenarioRepository;
    private final AIAnswerPrecedentRepository aiAnswerPrecedentRepository;

    public List<SimilarCaseResponse> createSimilarCases(
            List<LegalScenario> scenarios,
            List<Precedent> precedents) {

        List<SimilarCaseResponse> result = new ArrayList<>();

        if (scenarios != null && !scenarios.isEmpty()) {
            List<Long> scenarioIds = scenarios.stream()
                    .map(LegalScenario::getId)
                    .collect(Collectors.toList());
            List<LegalScenario> fullScenarios = scenarioRepository.findAllById(scenarioIds);
            for (LegalScenario scenario : fullScenarios) {
                result.add(convertScenarioToDto(scenario, "CAO"));
            }
        }

        if (precedents != null && !precedents.isEmpty()) {
            List<Long> precedentIds = precedents.stream()
                    .map(Precedent::getId)
                    .collect(Collectors.toList());
            List<Precedent> fullPrecedents = precedentRepository.findAllById(precedentIds);
            for (Precedent precedent : fullPrecedents) {
                result.add(convertPrecedentToDto(precedent, "CAO"));
            }
        }

        return result;
    }

    public void saveSimilarCaseRelations(AIAnswer aiAnswer,
                                         List<LegalScenario> scenarios,
                                         List<Precedent> precedents) {
        if (scenarios != null) {
            for (LegalScenario scenario : scenarios) {
                AIAnswerScenario relation = AIAnswerScenario.builder()
                        .aiAnswer(aiAnswer)
                        .scenario(scenario)
                        .relevance("CAO")
                        .build();
                aiAnswerScenarioRepository.save(relation);
            }
        }

        if (precedents != null) {
            for (Precedent precedent : precedents) {
                AIAnswerPrecedent relation = AIAnswerPrecedent.builder()
                        .aiAnswer(aiAnswer)
                        .precedent(precedent)
                        .relevance("TRUNG BÌNH")
                        .build();
                aiAnswerPrecedentRepository.save(relation);
            }
        }
    }

    public List<SimilarCaseResponse> loadSimilarCasesFromRelations(Long aiAnswerId) {
        List<SimilarCaseResponse> result = new ArrayList<>();

        List<AIAnswerScenario> scenarioRelations =
                aiAnswerScenarioRepository.findByAiAnswer_Id(aiAnswerId);
        for (AIAnswerScenario rel : scenarioRelations) {
            result.add(convertScenarioToDto(rel.getScenario(), rel.getRelevance()));
        }

        List<AIAnswerPrecedent> precedentRelations =
                aiAnswerPrecedentRepository.findByAiAnswer_Id(aiAnswerId);
        for (AIAnswerPrecedent rel : precedentRelations) {
            result.add(convertPrecedentToDto(rel.getPrecedent(), rel.getRelevance()));
        }

        return result;
    }

    private SimilarCaseResponse convertScenarioToDto(LegalScenario scenario, String relevance) {
        return SimilarCaseResponse.builder()
                .id(scenario.getId())
                .title(scenario.getTitle())
                .description(scenario.getSituationDescription())
                .analysis(scenario.getLegalAnalysis())
                .answer(scenario.getAnswer())
                .relevance(relevance != null ? relevance : "CAO")
                .type("SCENARIO")
                .reference(extractArticleReferences(scenario.getLegalAnalysis()))
                .build();
    }

    private SimilarCaseResponse convertPrecedentToDto(Precedent precedent, String relevance) {
        return SimilarCaseResponse.builder()
                .id(precedent.getId())
                .title(precedent.getTitle())
                .description(precedent.getSummary())
                .analysis(precedent.getLegalAnalysis())
                .answer(precedent.getContent())
                .relevance(relevance != null ? relevance : "TRUNG BÌNH")
                .type("PRECEDENT")
                .reference("Án lệ số " + precedent.getPrecedentNumber())
                .build();
    }

    private String extractArticleReferences(String content) {
        if (content == null || content.isEmpty()) return "";
        Pattern pattern = Pattern.compile("Điều\\s+(\\d+)");
        Matcher matcher = pattern.matcher(content);
        Set<String> articles = new LinkedHashSet<>();
        while (matcher.find()) articles.add(matcher.group(1));
        return articles.isEmpty() ? "" : "Điều " + String.join(", ", articles);
    }
}