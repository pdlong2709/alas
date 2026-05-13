import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { environment } from "@env/environment.development";
import { ApiResponse } from "@features/models/ai-consultation.model";
import { BookmarkCountByTypeRequest, BookmarkCountByTypeResponse, BookmarkResponse, BookmarksByTypeAndUserIdRequest, BookmarkWithNameResponse, CreateBookmarkRequest, DeleteBookmarkRequest } from "@features/models/bookmark.model";
import { Page } from "@shared/models/api-response.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class BookmarkService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private API_URL = `${environment.apiUrl}/bookmarks`;

    createBookmark(payload: CreateBookmarkRequest) {
        return this.http.post<ApiResponse<BookmarkResponse>>(`${this.API_URL}/createBookmark`, payload);
    }

    getAllBookmarksByUserIdAndType(payload: BookmarksByTypeAndUserIdRequest): Observable<ApiResponse<Page<BookmarkWithNameResponse>>> {
        return this.http.post<ApiResponse<Page<BookmarkWithNameResponse>>>(`${this.API_URL}/getAllBookmarksByTypeAndUserId`, payload);
    }
    countBookmarksByUserIdAndType(payload: BookmarkCountByTypeRequest): Observable<ApiResponse<BookmarkCountByTypeResponse>> {
        return this.http.post<ApiResponse<BookmarkCountByTypeResponse>>(`${this.API_URL}/countByType`, payload);
    }
    deleteBookmark(payload: DeleteBookmarkRequest): Observable<ApiResponse<void>> {
        return this.http.post<ApiResponse<void>>(`${this.API_URL}/deleteBookmark`, payload);
    }
}