package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.SuggestedQuestionStatus;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.CreateSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.UpdateSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.response.suggestedQuestionCategoryResponse.SuggestedQuestionCategoryResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.SuggestedQuestionCategoryMapper;
import com.alas.backend.model.SuggestedQuestionCategory;
import com.alas.backend.repository.SuggestedQuestionCategoryRepository;
import com.alas.backend.repository.SuggestedQuestionRepository;
import com.alas.backend.service.core.SuggestedQuestionCategoryService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class SuggestedQuestionCategoryServiceImpl implements SuggestedQuestionCategoryService {

    private final SuggestedQuestionCategoryRepository categoryRepository;
    private final SuggestedQuestionRepository questionRepository;

    @Override
    public SuggestedQuestionCategoryResponse create(CreateSuggestedQuestionCategoryRequest request) {
        String name = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndStatus(name, SuggestedQuestionStatus.ACTIVE)) {
            throw new BusinessException(ErrorCode.DUPLICATE_SUGGESTED_QUESTION_CATEGORY_NAME);
        }

        SuggestedQuestionCategory category = SuggestedQuestionCategory.builder()
                .name(name)
                .status(SuggestedQuestionStatus.ACTIVE)
                .build();

        return SuggestedQuestionCategoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    public List<SuggestedQuestionCategoryResponse> getAll() {
        return SuggestedQuestionCategoryMapper.toResponseList(
                categoryRepository.findByStatusOrderByIdAsc(SuggestedQuestionStatus.ACTIVE)
        );
    }

    @Override
    public SuggestedQuestionCategoryResponse getById(Long id) {
        SuggestedQuestionCategory category = categoryRepository.findByIdAndStatus(id, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY));
        return SuggestedQuestionCategoryMapper.toResponse(category);
    }

    @Override
    public SuggestedQuestionCategoryResponse update(Long id, UpdateSuggestedQuestionCategoryRequest request) {
        SuggestedQuestionCategory category = categoryRepository.findByIdAndStatus(id, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY));

        String name = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNotAndStatus(name, id, SuggestedQuestionStatus.ACTIVE)) {
            throw new BusinessException(ErrorCode.DUPLICATE_SUGGESTED_QUESTION_CATEGORY_NAME);
        }

        category.setName(name);
        return SuggestedQuestionCategoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    public void delete(Long id) {
        SuggestedQuestionCategory category = categoryRepository.findByIdAndStatus(id, SuggestedQuestionStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SUGGESTED_QUESTION_CATEGORY));

        questionRepository.softDeleteByCategoryId(id, SuggestedQuestionStatus.DELETED);
        category.setStatus(SuggestedQuestionStatus.DELETED);
        categoryRepository.save(category);
    }
}

