package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.dto.response.legalCaseResponse.LegalCategoryResponse;
import com.alas.backend.service.core.LegalCategoryService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class LegalCategoryServiceImpl implements LegalCategoryService {
    @Override
    public List<LegalCategoryResponse> getAllLegalCategories() {
        List<LegalCategoryResponse> list = new ArrayList<>();
        LegalCategory[] categories = LegalCategory.values();
        for(LegalCategory legalCategory : categories){
            LegalCategoryResponse categoryResponse = new LegalCategoryResponse(legalCategory.name(), legalCategory.getDisplayName());
            list.add(categoryResponse);
        }
        return list;
    }
}
