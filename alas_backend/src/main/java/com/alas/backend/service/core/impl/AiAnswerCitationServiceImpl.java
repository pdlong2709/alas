package com.alas.backend.service.core.impl;

import com.alas.backend.dto.request.aiAnswerCitationRequest.GetAllCitationsByAnswerRequest;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import com.alas.backend.model.AIAnswer;
import com.alas.backend.model.AIAnswerCitation;
import com.alas.backend.common.enums.DocumentType;
import com.alas.backend.repository.AIAnswerRepository;
import com.alas.backend.repository.AiAnswerCitationRepository;
import com.alas.backend.service.core.AiAnswerCitationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiAnswerCitationServiceImpl implements AiAnswerCitationService {

    private final AiAnswerCitationRepository aiAnswerCitationRepository;
    private final AIAnswerRepository aiAnswerRepository;

    @Override
    public List<AiAnswerCitationResponse> getAllAiAnswerCitationsByAnswer(
            GetAllCitationsByAnswerRequest request) {

        if (request == null || request.getAiAnswerId() == null) {
            return Collections.emptyList();
        }

        AIAnswer aiAnswer = aiAnswerRepository.findByQueryMessage_Id(request.getAiAnswerId());

        if(aiAnswer == null){
            aiAnswer = aiAnswerRepository.findById(request.getAiAnswerId()).orElse(null);
        }

        List<AIAnswerCitation> citations =
                aiAnswerCitationRepository.findFullByAiAnswerId(aiAnswer.getId());

        if (citations == null || citations.isEmpty()) {
            return Collections.emptyList();
        }

        return citations.stream()
                .filter(Objects::nonNull)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private AiAnswerCitationResponse mapToResponse(AIAnswerCitation citation) {

        AiAnswerCitationResponse res = new AiAnswerCitationResponse();

        // aiAnswerId
        if (citation.getAiAnswer() != null) {
            res.setAiAnswerId(citation.getAiAnswer().getId());
        }

        // quote
        res.setQuote(citation.getQuote());

        // article
        if (citation.getLegalArticle() != null) {
            res.setLegalArticleNumber(
                    citation.getLegalArticle().getArticleNumber()
            );

            // document info từ article
            if (citation.getLegalArticle().getSection().getChapter().getDocument() != null) {
                res.setDocumentTitle(
                        citation.getLegalArticle().getSection().getChapter().getDocument().getDocumentCode()
                );

                res.setDocumentTitle(
                        citation.getLegalArticle().getSection().getChapter().getDocument().getTitle()
                );

                res.setDocumentType(
                        safeDocumentType(citation.getLegalArticle().getSection().getChapter().getDocument().getDocumentType())
                );
            }
        }

        // clause
        if (citation.getLegalClause() != null) {
            res.setLegalClauseNumber(
                    citation.getLegalClause().getClauseNumber()
            );

            // nếu chưa có document thì lấy từ clause
            if (res.getDocumentTitle() == null &&
                    citation.getLegalClause().getArticle() != null &&
                    citation.getLegalClause().getArticle().getSection().getChapter().getDocument() != null) {

                res.setDocumentTitle(
                        citation.getLegalClause().getArticle().getSection().getChapter().getDocument().getDocumentCode()
                );

                res.setDocumentTitle(
                        citation.getLegalClause().getArticle().getSection().getChapter().getDocument().getTitle()
                );

                res.setDocumentType(
                        safeDocumentType(
                                citation.getLegalClause().getArticle().getSection().getChapter().getDocument().getDocumentType()
                        )
                );
            }
        }

        return res;
    }

    // helper tránh null hoặc lỗi enum
    private DocumentType safeDocumentType(DocumentType type) {
        return type != null ? type : null;
    }
}