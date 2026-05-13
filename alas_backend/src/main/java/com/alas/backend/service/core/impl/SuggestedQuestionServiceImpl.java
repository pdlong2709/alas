package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.SuggestedQuestionStatus;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.dto.request.suggestedQuestionRequest.CreateSuggestedQuestionRequest;
import com.alas.backend.dto.request.suggestedQuestionRequest.UpdateSuggestedQuestionRequest;
import com.alas.backend.dto.response.suggestedQuestionResponse.SuggestedQuestionResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.SuggestedQuestionMapper;
import com.alas.backend.model.SuggestedQuestion;
import com.alas.backend.model.SuggestedQuestionCategory;
import com.alas.backend.model.User;
import com.alas.backend.repository.SuggestedQuestionCategoryRepository;
import com.alas.backend.repository.SuggestedQuestionRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.SuggestedQuestionService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class SuggestedQuestionServiceImpl implements SuggestedQuestionService {

    private final SuggestedQuestionRepository questionRepository;
    private final SuggestedQuestionCategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Override
    public SuggestedQuestionResponse create(CreateSuggestedQuestionRequest request, Long adminId) {
        SuggestedQuestionCategory category = categoryRepository.findByIdAndStatus(request.getCategoryId(), SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (admin.getRole() != UserRole.ADMIN) {
            throw new BusinessException(ErrorCode.USER_NOT_ADMIN);
        }

        SuggestedQuestion question = SuggestedQuestion.builder()
                .category(category)
                .question(request.getQuestion().trim())
                .user(admin)
                .status(SuggestedQuestionStatus.ACTIVE)
                .build();

        return SuggestedQuestionMapper.toResponse(questionRepository.save(question));
    }

    @Override
    public List<SuggestedQuestionResponse> getAll(Long categoryId) {
        if (categoryId == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY);
        }

        categoryRepository.findByIdAndStatus(categoryId, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY));

        return SuggestedQuestionMapper.toResponseList(
                questionRepository.findByCategory_IdAndStatusOrderByIdAsc(categoryId, SuggestedQuestionStatus.ACTIVE)
        );
    }

    @Override
    public List<SuggestedQuestionResponse> search(String keyword, Integer limit) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return Collections.emptyList();
        }

        int finalLimit = (limit == null || limit <= 0) ? 5 : Math.min(limit, 20);

        List<SuggestedQuestion> questions = questionRepository.searchByQuestionFullText(
                keyword.trim(),
                SuggestedQuestionStatus.ACTIVE.name(),
                PageRequest.of(0, finalLimit)
        );

        return SuggestedQuestionMapper.toResponseList(questions);
    }

    @Override
    public SuggestedQuestionResponse getById(Long id) {
        SuggestedQuestion question = questionRepository.findByIdAndStatus(id, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION));
        return SuggestedQuestionMapper.toResponse(question);
    }

    @Override
    public SuggestedQuestionResponse update(Long id, UpdateSuggestedQuestionRequest request) {
        SuggestedQuestion question = questionRepository.findByIdAndStatus(id, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION));

        SuggestedQuestionCategory category = categoryRepository.findByIdAndStatus(request.getCategoryId(), SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY));

        question.setCategory(category);
        question.setQuestion(request.getQuestion().trim());

        return SuggestedQuestionMapper.toResponse(questionRepository.save(question));
    }

    @Override
    public void delete(Long id) {
        SuggestedQuestion question = questionRepository.findByIdAndStatus(id, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION));
        question.setStatus(SuggestedQuestionStatus.DELETED);
        questionRepository.save(question);
    }
}

