import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ExpertReviewPageResponse,
  ExpertReviewStatisticsResponse,
  ExpertReviewDetailResponse,
  UpdateExpertReviewResponse,
  UpdateExpertReviewRequest,
  FilterRequest
} from '../../models/expert-review.model';

@Injectable({
  providedIn: 'root'
})
export class ExpertReviewService {
  private apiUrl = `${environment.apiUrl}/expertReview`;

  constructor(private http: HttpClient) {}

  /**
   * Lấy tất cả đánh giá của expert
   */
  getAllByExpert(userId: number, page: number = 0, size: number = 5): Observable<ExpertReviewPageResponse> {
    return this.http.post<ExpertReviewPageResponse>(
      `${this.apiUrl}/getAllByExpert`,
      { userId, page, size }
    );
  }

  /**
   * Lấy thống kê
   */
  getStatistics(expertId: number): Observable<ExpertReviewStatisticsResponse> {
    return this.http.post<ExpertReviewStatisticsResponse>(
      `${this.apiUrl}/statisticByExpert`,
      { expertId }
    );
  }

  /**
   * Lọc đánh giá
   */
  filterReviews(filterRequest: FilterRequest): Observable<ExpertReviewPageResponse> {
    return this.http.post<ExpertReviewPageResponse>(
      `${this.apiUrl}/filter`,
      filterRequest
    );
  }

  /**
   * Lấy chi tiết đánh giá
   */
  getDetail(userId: number, expertReviewId: number): Observable<ExpertReviewDetailResponse> {
    return this.http.post<ExpertReviewDetailResponse>(
      `${this.apiUrl}/getDetailExpertReview`,
      { userId, expertReviewId }
    );
  }

  /**
   * Cập nhật đánh giá
   */
  updateReview(request: UpdateExpertReviewRequest): Observable<UpdateExpertReviewResponse> {
    return this.http.post<UpdateExpertReviewResponse>(
      `${this.apiUrl}/updateExpertReview`,
      request
    );
  }
}