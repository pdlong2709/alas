import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { environment } from "@env/environment.development";
import { ApiResponse } from "@features/models/ai-consultation.model";
import { BookmarkCountByTypeRequest, BookmarkCountByTypeResponse, BookmarkResponse, BookmarksByTypeAndUserIdRequest, BookmarkWithNameResponse, CreateBookmarkRequest, DeleteBookmarkRequest } from "@features/models/bookmark.model";
import { CreateSuggestedQuestionCategoryRequest, GetSuggestedQuestionListRequest, SearchSuggestedQuestionRequest, SuggestedQuestionCategoryResponse, SuggestedQuestionResponse } from "@features/models/suggested-question.model";
import { Page } from "@shared/models/api-response.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class SuggestedQuestionService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private QUESTION_URL = `${environment.apiUrl}/suggestedQuestions`;
    private QUESTION_CATEGORY_URL = `${environment.apiUrl}/suggestedQuestionCategories`;


    getAllQuestionsByCategoryId(payload: GetSuggestedQuestionListRequest): Observable<ApiResponse<SuggestedQuestionResponse[]>> {
        return this.http.post<ApiResponse<SuggestedQuestionResponse[]>>(
            `${this.QUESTION_URL}/getAll`,
            payload
        );
    }

    searchQuestions(payload: SearchSuggestedQuestionRequest): Observable<ApiResponse<SuggestedQuestionResponse[]>> {
        return this.http.post<ApiResponse<SuggestedQuestionResponse[]>>(
            `${this.QUESTION_URL}/search`,
            payload
        );
    }

    getAllCategories(): Observable<ApiResponse<SuggestedQuestionCategoryResponse[]>> {
        return this.http.post<ApiResponse<SuggestedQuestionCategoryResponse[]>>(
            `${this.QUESTION_CATEGORY_URL}/getAll`,
            {}
        );
    }
}