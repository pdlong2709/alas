package com.alas.backend.service.core;

import com.alas.backend.dto.response.legalCaseResponse.LegalCategoryResponse;

import java.util.List;

public interface LegalCategoryService {
    List<LegalCategoryResponse> getAllLegalCategories();
}
