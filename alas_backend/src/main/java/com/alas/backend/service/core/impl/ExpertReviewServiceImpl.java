package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.request.expertReviewRequest.*;
import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewResponse;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewStatisticResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.ExpertReviewMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.ExpertReviewService;
import com.alas.backend.service.embedding.EmbeddingGenerationService;
import com.alas.backend.service.helper.ExpertReviewSimilarCaseHelper;
import com.alas.backend.service.helper.SimilarCaseHelper;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ExpertReviewServiceImpl implements ExpertReviewService {

    private final ExpertReviewRepository expertReviewRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final QueryMessageRepository queryMessageRepository;
    private final QuerySessionRepository querySessionRepository;
    private final AIAnswerRepository aiAnswerRepository;
    private final EmbeddingGenerationService embeddingService;
    private final ExpertReviewSimilarCaseHelper reviewSimilarCaseHelper;
    private final SimilarCaseHelper similarCaseHelper;
    private final ExpertReviewMapper expertReviewMapper;
    private final ObjectMapper objectMapper;

    @Override
    public Page<ExpertReviewResponse> getAllReviewByExpert(GetAllReviewByExpert request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User expert = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (expert.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<ExpertReview> reviews = expertReviewRepository.findByExpert_Id(request.getUserId(), pageable);

        return expertReviewMapper.toExpertReviewResponsePage(reviews);
    }

    @Override
    public ExpertReviewResponse createReview(CreateExpertReviewRequest request) {
        if (request.getMessageId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_AI_ANSWER);
        }
        if (request.getUserId() == null || request.getExpertId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        QueryMessage aiMessage = findAiMessage(request.getMessageId());

        if (aiMessage == null || aiMessage.getSender() != MessageSender.AI) {
            AIAnswer aiAnswer = aiAnswerRepository.findById(request.getMessageId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_MESSAGE));
            aiMessage = aiAnswer.getQueryMessage();
        }

        QueryMessage userMessage = queryMessageRepository
                .findTopBySession_IdAndCreatedAtLessThanOrderByCreatedAtDesc(
                        aiMessage.getSession().getId(),
                        aiMessage.getCreatedAt());

        if (userMessage == null || userMessage.getSender() != MessageSender.USER) {
            throw new BusinessException(ErrorCode.NOT_FOUND_QUERY_MESSAGE);
        }

        AIAnswer aiAnswer = aiAnswerRepository.findByQueryMessage_Id(aiMessage.getId());
        if (aiAnswer == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_AI_ANSWER);
        }

        aiAnswer.setStatus(AIAnswerStatus.SEND_TO_EXPERT);
        aiAnswerRepository.save(aiAnswer);

        User requestUser = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        User expert = userRepository.findById(request.getExpertId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (expert.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.NOT_AN_EXPERT);
        }

        QuerySession session = querySessionRepository.findById(aiMessage.getSession().getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));

        if (!session.getUser().getId().equals(requestUser.getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        ExpertReview existingReview = expertReviewRepository.findByQueryMessage_Id(aiMessage.getId());
        if (existingReview != null) {
            throw new BusinessException(ErrorCode.EXIST_REVIEW);
        }

        ExpertReview newReview = new ExpertReview();
        newReview.setQueryMessage(aiMessage);
        newReview.setExpert(expert);
        newReview.setStatus(ReviewStatus.PENDING);
        newReview.setQuestion(userMessage.getContent());

        newReview.setEditedSummary(extractSummaryFromExplanation(aiAnswer.getExplanation()));
        newReview.setEditedLegalBasis(extractLegalBasisFromExplanation(aiAnswer.getExplanation()));
        newReview.setEditedAnalysis(extractAnalysisFromExplanation(aiAnswer.getExplanation()));
        newReview.setEditedConclusion(extractConclusionFromExplanation(aiAnswer.getExplanation()));
        newReview.setEditedActionSteps(aiAnswer.getActionSteps());
        newReview.setEditedNote(aiAnswer.getWarningNote());
        newReview.setComment("");
        newReview.setReviewedAt(null);

        ExpertReview savedReview = expertReviewRepository.save(newReview);

        List<SimilarCaseResponse> similarCases = reviewSimilarCaseHelper.createSimilarCasesFromAIAnswer(aiAnswer);
        reviewSimilarCaseHelper.saveReviewSimilarCases(savedReview, similarCases);

        sendNotificationToExpert(expert, requestUser, savedReview.getId());

        return expertReviewMapper.toExpertReviewResponse(savedReview);
    }

    @Override
    public ExpertReviewStatisticResponse getReviewStatistic(ExpertStatisticRequest request) {
        if (request.getExpertId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User expert = userRepository.findById(request.getExpertId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (expert.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        Long total = expertReviewRepository.countByExpert_Id(request.getExpertId());
        Long pending = expertReviewRepository.countByExpert_IdAndStatus(request.getExpertId(), ReviewStatus.PENDING);
        Long reviewed = expertReviewRepository.countByExpert_IdAndStatus(request.getExpertId(), ReviewStatus.REVIEWED);

        return new ExpertReviewStatisticResponse(
                total != null ? total : 0L,
                pending != null ? pending : 0L,
                reviewed != null ? reviewed : 0L
        );
    }

    @Override
    public Page<ExpertReviewResponse> filterReviews(ExpertReviewFilterRequest request) {
        if (request.getExpertId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User expert = userRepository.findById(request.getExpertId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (expert.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<ExpertReview> reviews = expertReviewRepository.filterReviews(
                request.getExpertId(),
                request.getStatus(),
                request.getFromDate(),
                request.getToDate(),
                pageable);

        return expertReviewMapper.toExpertReviewResponsePage(reviews);
    }

    @Override
    public ExpertReviewResponse getDetailExpertReview(GetDetailExpertReviewRequest request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User expert = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (!expert.getRole().equals(UserRole.EXPERT)) {
            throw new BusinessException(ErrorCode.NOT_AN_EXPERT);
        }

        if (request.getExpertReviewId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_EXPERT_REVIEW);
        }

        ExpertReview review = expertReviewRepository.findById(request.getExpertReviewId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_EXPERT_REVIEW));

        if (!expert.getId().equals(review.getExpert().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        return expertReviewMapper.toExpertReviewResponse(review);
    }

    @Override
    public ExpertReviewResponse updateExpertReview(UpdateExpertReviewRequest request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User expert = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (!expert.getRole().equals(UserRole.EXPERT)) {
            throw new BusinessException(ErrorCode.NOT_AN_EXPERT);
        }

        if (request.getExpertReviewId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_EXPERT_REVIEW);
        }

        ExpertReview review = expertReviewRepository.findById(request.getExpertReviewId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_EXPERT_REVIEW));

        if (!expert.getId().equals(review.getExpert().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        validateUpdateRequest(request);

        QueryMessage aiMessage = review.getQueryMessage();
        AIAnswer aiAnswer = aiAnswerRepository.findByQueryMessage_Id(aiMessage.getId());

        review.setEditedSummary(request.getEditedSummary());
        review.setEditedLegalBasis(request.getEditedLegalBasis());
        review.setEditedAnalysis(request.getEditedAnalysis());
        review.setEditedConclusion(request.getEditedConclusion());
        review.setEditedActionSteps(request.getEditedActionSteps());
        review.setEditedNote(request.getEditedNote());
        review.setComment(request.getComment());
        review.setStatus(request.getStatus());
        review.setReviewedAt(LocalDateTime.now());

        reviewSimilarCaseHelper.updateSimilarCaseStatus(
                review.getId(),
                request.getAcceptedSimilarCaseIds(),
                request.getRejectedSimilarCaseIds()
        );

        expertReviewRepository.save(review);

        if (aiAnswer != null) {
            syncContentToAiAnswer(aiAnswer, review, expert);
        }

        sendNotificationToUser(aiMessage, expert, review.getId());

        return expertReviewMapper.toExpertReviewResponse(review);
    }

    private void syncContentToAiAnswer(AIAnswer aiAnswer, ExpertReview review, User expert) {
        String newExplanation = buildExplanationFromSections(
                review.getEditedSummary(),
                review.getEditedLegalBasis(),
                review.getEditedAnalysis(),
                review.getEditedConclusion());
        aiAnswer.setExplanation(newExplanation);

        aiAnswer.getAnswerScenarios().clear();
        aiAnswer.getAnswerPrecedents().clear();

        List<LegalScenario> acceptedScenarios = reviewSimilarCaseHelper.getAcceptedScenarios(review.getId());
        List<Precedent> acceptedPrecedents = reviewSimilarCaseHelper.getAcceptedPrecedents(review.getId());

        if (!acceptedScenarios.isEmpty() || !acceptedPrecedents.isEmpty()) {
            similarCaseHelper.saveSimilarCaseRelations(aiAnswer, acceptedScenarios, acceptedPrecedents);
        }

        if (hasContent(review.getEditedActionSteps())) {
            aiAnswer.setActionSteps(review.getEditedActionSteps());
        }

        if (hasContent(review.getEditedNote())) {
            aiAnswer.setWarningNote(review.getEditedNote());
        }

        if (hasContent(review.getComment())) {
            aiAnswer.setExpertComment(review.getComment());
        } else {
            aiAnswer.setExpertComment(null);
        }

        aiAnswer.setStatus(AIAnswerStatus.REVIEWED);
        aiAnswerRepository.saveAndFlush(aiAnswer);
        embeddingService.generateQueryMessageEmbeddings();
        embeddingService.upsertSingleAIAnswer(aiAnswer);
    }

    // ===== Các phương thức helper =====

    private QueryMessage findAiMessage(Long messageId) {
        QueryMessage aiMessage = queryMessageRepository.findById(messageId).orElse(null);
        return aiMessage;
    }

    private void sendNotificationToExpert(User expert, User requestUser, Long reviewId) {
        Notification notification = new Notification();
        notification.setUser(expert);
        notification.setType(NotificationType.EXPERT_REVIEW_REQUEST);
        notification.setTitle("Yêu cầu đánh giá mới");
        notification.setMessage("Bạn có một yêu cầu đánh giá câu trả lời AI mới từ người dùng \""
                + requestUser.getFullName() + "\"");
        notification.setTargetType(NotificationTargetType.EXPERT_REVIEW);
        notification.setTargetId(reviewId);
        notification.setRedirectUrl("/expert/review-ai");
        notificationRepository.save(notification);
    }

    private void sendNotificationToUser(QueryMessage aiMessage, User expert, Long reviewId) {
        User messageOwner = aiMessage.getSession().getUser();

        Notification notification = new Notification();
        notification.setUser(messageOwner);
        notification.setType(NotificationType.EXPERT_REVIEW_COMPLETED);
        notification.setTitle("Đánh giá chuyên gia đã hoàn tất");
        notification.setMessage("Chuyên gia \"" + expert.getFullName() + "\" đã đánh giá câu trả lời AI của bạn");
        notification.setTargetType(NotificationTargetType.EXPERT_REVIEW);
        notification.setTargetId(reviewId);
        notification.setRedirectUrl("/ai-consultation/session/" + aiMessage.getSession().getId());
        notificationRepository.save(notification);
    }

    private void validateUpdateRequest(UpdateExpertReviewRequest request) {
        if (request.getEditedSummary() == null) {
            throw new BusinessException(ErrorCode.EMPTY_EDITED_SUMMARY);
        }
        if (request.getEditedLegalBasis() == null) {
            throw new BusinessException(ErrorCode.EMPTY_EDITED_LEGAL_BASIS);
        }
        if (request.getEditedAnalysis() == null) {
            throw new BusinessException(ErrorCode.EMPTY_EDITED_ANALYSIS);
        }
        if (request.getEditedConclusion() == null) {
            throw new BusinessException(ErrorCode.EMPTY_EDITED_CONCLUSION);
        }
//        if (request.getEditedActionSteps() == null) {
//            throw new BusinessException(ErrorCode.EMPTY_EDITED_ACTION_STEPS);
//        }
//        if (request.getEditedNote() == null) {
//            throw new BusinessException(ErrorCode.EMPTY_EDITED_NOTE);
//        }
        if (request.getStatus() == null) {
            throw new BusinessException(ErrorCode.EMPTY_REVIEW_STATUS);
        }
        if (request.getStatus().equals(ReviewStatus.PENDING)) {
            throw new BusinessException(ErrorCode.STATUS_NOT_PENDING);
        }
    }

    private String buildExplanationFromSections(String summary, String legalBasis, String analysis, String conclusion) {
        StringBuilder sb = new StringBuilder();

        if (hasContent(summary)) {
            sb.append("TÓM TẮT:\n").append(removeHtmlTags(summary)).append("\n\n");
        }
        if (hasContent(legalBasis)) {
            sb.append("CĂN CỨ PHÁP LÝ:\n").append(removeHtmlTags(legalBasis)).append("\n\n");
        }
        if (hasContent(analysis)) {
            sb.append("PHÂN TÍCH CHI TIẾT:\n").append(removeHtmlTags(analysis)).append("\n\n");
        }
        if (hasContent(conclusion)) {
            sb.append("KẾT LUẬN:\n").append(removeHtmlTags(conclusion));
        }

        return sb.toString().trim();
    }

    private String removeHtmlTags(String html) {
        if (!hasContent(html)) return "";
        return html.replaceAll("<[^>]+>", " ").replaceAll("\\s+", " ").trim();
    }

    private String extractSummaryFromExplanation(String explanation) {
        return extractSection(explanation, "TÓM TẮT",
                new String[]{"CĂN CỨ PHÁP LÝ", "PHÂN TÍCH CHI TIẾT", "KẾT LUẬN"});
    }

    private String extractLegalBasisFromExplanation(String explanation) {
        return extractSection(explanation, "CĂN CỨ PHÁP LÝ",
                new String[]{"PHÂN TÍCH CHI TIẾT", "KẾT LUẬN", "TÓM TẮT"});
    }

    private String extractAnalysisFromExplanation(String explanation) {
        return extractSection(explanation, "PHÂN TÍCH CHI TIẾT",
                new String[]{"KẾT LUẬN", "TÓM TẮT", "CĂN CỨ PHÁP LÝ"});
    }

    private String extractConclusionFromExplanation(String explanation) {
        return extractSection(explanation, "KẾT LUẬN",
                new String[]{"TÓM TẮT", "CĂN CỨ PHÁP LÝ", "PHÂN TÍCH CHI TIẾT"});
    }

    private String extractSection(String text, String sectionName, String[] nextSections) {
        if (!hasContent(text)) return "";

        int startIndex = -1;
        String[] possiblePatterns = {
                sectionName + ":\n",
                sectionName + ": \n",
                sectionName + ":"
        };

        for (String pattern : possiblePatterns) {
            int index = text.indexOf(pattern);
            if (index >= 0) {
                startIndex = index + pattern.length();
                break;
            }
        }

        if (startIndex < 0) return "";

        int endIndex = text.length();
        for (String nextSection : nextSections) {
            String[] nextPatterns = {nextSection + ":\n", nextSection + ": \n", nextSection + ":"};
            for (String pattern : nextPatterns) {
                int index = text.indexOf(pattern, startIndex);
                if (index > 0 && index < endIndex) {
                    endIndex = index;
                }
            }
        }

        return text.substring(startIndex, endIndex).trim();
    }

    private boolean hasContent(String content) {
        return content != null && !content.trim().isEmpty();
    }
}