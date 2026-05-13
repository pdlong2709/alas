import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import {
    CreateSuggestedQuestionCategoryRequest,
    CreateSuggestedQuestionRequest,
    DeleteSuggestedQuestionCategoryRequest,
    DeleteSuggestedQuestionRequest,
    SuggestedQuestionCategoryResponse,
    SuggestedQuestionResponse,
    UpdateSuggestedQuestionCategoryRequest,
    UpdateSuggestedQuestionRequest
} from '@features/models/suggested-question.model';
import { ApiResponse, Page } from '@shared/models/api-response.model';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class SuggestedQuestionManagementService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/admin`;

    //suggested question
    createQuestion(payload: CreateSuggestedQuestionRequest): Observable<ApiResponse<SuggestedQuestionResponse>> {
        return this.http.post<ApiResponse<SuggestedQuestionResponse>>(`${this.API_URL}/suggestedQuestions`, payload);
    }

    updateQuestion(payload: UpdateSuggestedQuestionRequest): Observable<ApiResponse<SuggestedQuestionResponse>> {
        return this.http.put<ApiResponse<SuggestedQuestionResponse>>(`${this.API_URL}/suggestedQuestions`, payload);
    }

    deleteQuestion(payload: DeleteSuggestedQuestionRequest): Observable<ApiResponse<void>> {
        return this.http.delete<ApiResponse<void>>(`${this.API_URL}/suggestedQuestions`, { body: payload });
    }

    //suggested question category

    createCategory(payload: CreateSuggestedQuestionCategoryRequest): Observable<ApiResponse<SuggestedQuestionCategoryResponse>> {
        return this.http.post<ApiResponse<SuggestedQuestionCategoryResponse>>(`${this.API_URL}/suggestedQuestionCategories`, payload);
    }

    updateCategory(payload: UpdateSuggestedQuestionCategoryRequest): Observable<ApiResponse<SuggestedQuestionCategoryResponse>> {
        return this.http.put<ApiResponse<SuggestedQuestionCategoryResponse>>(`${this.API_URL}/suggestedQuestionCategories`, payload);
    }

    deleteCategory(payload: DeleteSuggestedQuestionCategoryRequest): Observable<ApiResponse<void>> {
        return this.http.delete<ApiResponse<void>>(`${this.API_URL}/suggestedQuestionCategories`, { body: payload });
    }
}



