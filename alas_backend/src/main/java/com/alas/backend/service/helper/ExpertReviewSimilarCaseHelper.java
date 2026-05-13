package com.alas.backend.service.helper;

import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ExpertReviewSimilarCaseHelper {

    private final LegalScenarioRepository scenarioRepository;
    private final PrecedentRepository precedentRepository;
    private final ExpertReviewScenarioRepository reviewScenarioRepository;
    private final ExpertReviewPrecedentRepository reviewPrecedentRepository;

    public List<SimilarCaseResponse> createSimilarCasesFromAIAnswer(AIAnswer aiAnswer) {
        List<SimilarCaseResponse> result = new ArrayList<>();

        if (aiAnswer.getAnswerScenarios() != null) {
            for (AIAnswerScenario rel : aiAnswer.getAnswerScenarios()) {
                result.add(convertScenarioToDto(rel.getScenario(), rel.getRelevance(), "PENDING"));
            }
        }

        if (aiAnswer.getAnswerPrecedents() != null) {
            for (AIAnswerPrecedent rel : aiAnswer.getAnswerPrecedents()) {
                result.add(convertPrecedentToDto(rel.getPrecedent(), rel.getRelevance(), "PENDING"));
            }
        }

        return result;
    }

    public void saveReviewSimilarCases(ExpertReview review,
                                       List<SimilarCaseResponse> similarCases) {
        if (similarCases == null) return;

        for (SimilarCaseResponse sc : similarCases) {
            if ("SCENARIO".equals(sc.getType())) {
                LegalScenario scenario = scenarioRepository.findById(sc.getId())
                        .orElse(null);
                if (scenario != null) {
                    ExpertReviewScenario relation = ExpertReviewScenario.builder()
                            .expertReview(review)
                            .scenario(scenario)
                            .status(sc.getExpertStatus() != null ? sc.getExpertStatus() : "PENDING")
                            .relevance(sc.getRelevance())
                            .build();
                    reviewScenarioRepository.save(relation);
                }
            } else if ("PRECEDENT".equals(sc.getType())) {
                Precedent precedent = precedentRepository.findById(sc.getId())
                        .orElse(null);
                if (precedent != null) {
                    ExpertReviewPrecedent relation = ExpertReviewPrecedent.builder()
                            .expertReview(review)
                            .precedent(precedent)
                            .status(sc.getExpertStatus() != null ? sc.getExpertStatus() : "PENDING")
                            .relevance(sc.getRelevance())
                            .build();
                    reviewPrecedentRepository.save(relation);
                }
            }
        }
    }

    public List<SimilarCaseResponse> loadSimilarCasesFromReview(Long expertReviewId) {
        List<SimilarCaseResponse> result = new ArrayList<>();

        List<ExpertReviewScenario> scenarioRelations =
                reviewScenarioRepository.findByExpertReview_Id(expertReviewId);
        for (ExpertReviewScenario rel : scenarioRelations) {
            result.add(convertScenarioToDto(rel.getScenario(), rel.getRelevance(), rel.getStatus()));
        }

        List<ExpertReviewPrecedent> precedentRelations =
                reviewPrecedentRepository.findByExpertReview_Id(expertReviewId);
        for (ExpertReviewPrecedent rel : precedentRelations) {
            result.add(convertPrecedentToDto(rel.getPrecedent(), rel.getRelevance(), rel.getStatus()));
        }

        return result;
    }

    public void updateSimilarCaseStatus(Long expertReviewId,
                                        List<Integer> acceptedIds,
                                        List<Integer> rejectedIds) {
        List<ExpertReviewScenario> scenarios = reviewScenarioRepository.findByExpertReview_Id(expertReviewId);
        for (ExpertReviewScenario rel : scenarios) {
            int caseId = rel.getScenario().getId().intValue();
            if (acceptedIds != null && acceptedIds.contains(caseId)) {
                rel.setStatus("ACCEPTED");
                reviewScenarioRepository.save(rel);
            } else if (rejectedIds != null && rejectedIds.contains(caseId)) {
                rel.setStatus("REJECTED");
                reviewScenarioRepository.save(rel);
            }
        }

        List<ExpertReviewPrecedent> precedents = reviewPrecedentRepository.findByExpertReview_Id(expertReviewId);
        for (ExpertReviewPrecedent rel : precedents) {
            int caseId = rel.getPrecedent().getId().intValue();
            if (acceptedIds != null && acceptedIds.contains(caseId)) {
                rel.setStatus("ACCEPTED");
                reviewPrecedentRepository.save(rel);
            } else if (rejectedIds != null && rejectedIds.contains(caseId)) {
                rel.setStatus("REJECTED");
                reviewPrecedentRepository.save(rel);
            }
        }
    }

    public List<LegalScenario> getAcceptedScenarios(Long expertReviewId) {
        return reviewScenarioRepository.findByExpertReview_Id(expertReviewId).stream()
                .filter(rel -> "ACCEPTED".equals(rel.getStatus()))
                .map(ExpertReviewScenario::getScenario)
                .collect(Collectors.toList());
    }


    public List<Precedent> getAcceptedPrecedents(Long expertReviewId) {
        return reviewPrecedentRepository.findByExpertReview_Id(expertReviewId).stream()
                .filter(rel -> "ACCEPTED".equals(rel.getStatus()))
                .map(ExpertReviewPrecedent::getPrecedent)
                .collect(Collectors.toList());
    }

    private SimilarCaseResponse convertScenarioToDto(LegalScenario scenario, String relevance, String status) {
        return SimilarCaseResponse.builder()
                .id(scenario.getId())
                .title(scenario.getTitle())
                .description(scenario.getSituationDescription())
                .analysis(scenario.getLegalAnalysis())
                .answer(scenario.getAnswer())
                .relevance(relevance != null ? relevance : "CAO")
                .type("SCENARIO")
                .expertStatus(status)
                .build();
    }

    private SimilarCaseResponse convertPrecedentToDto(Precedent precedent, String relevance, String status) {
        return SimilarCaseResponse.builder()
                .id(precedent.getId())
                .title(precedent.getTitle())
                .description(precedent.getSummary())
                .analysis(precedent.getLegalAnalysis())
                .answer(precedent.getContent())
                .relevance(relevance != null ? relevance : "TRUNG BÌNH")
                .type("PRECEDENT")
                .expertStatus(status)
                .build();
    }
}