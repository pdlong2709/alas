import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  ChatSession,
  ChatMessage,
  AiAnswer,
  AiAnswerFeedback,
  Citation,
  GetAllSessionsRequest,
  GetMessagesRequest,
  GetAiAnswerByMessageIdRequest,
  GetCitationsByAnswerIdRequest,
  CreateSessionRequest,
  DeleteSessionRequest,
  RenameSessionRequest,
  SearchSessionRequest,
  CreateFeedbackRequest,
  AiConsultingRequest,
  ReGenerateRequest,
  CreateExpertReviewRequest,
  GetRandomExpertRequest,
  GetAllExpertsRequest,
  Expert,
  SaveSessionRequest,
  Bookmark,
} from '@features/models/ai-consultation.model';

@Injectable({ providedIn: 'root' })
export class AiChatService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  getAllSessions(
    payload: GetAllSessionsRequest,
  ): Observable<ApiResponse<ChatSession[]>> {
    return this.http.post<ApiResponse<ChatSession[]>>(
      `${this.API_URL}/querySessions/getAllQuerySessionsByUser`,
      payload,
    );
  }

  getMessagesBySession(
    payload: GetMessagesRequest,
  ): Observable<ApiResponse<ChatMessage[]>> {
    return this.http.post<ApiResponse<ChatMessage[]>>(
      `${this.API_URL}/queryMessages/getAllMessagesBySession`,
      payload,
    );
  }

  getAiAnswerByMessageId(
    payload: GetAiAnswerByMessageIdRequest,
  ): Observable<ApiResponse<AiAnswer>> {
    return this.http.post<ApiResponse<AiAnswer>>(
      `${this.API_URL}/aiAnswers/getAiAnswerByMessageId`,
      payload,
    );
  }

  getCitationsByAnswerId(
    aiAnswerId: number,
  ): Observable<ApiResponse<Citation[]>> {
    return this.http.post<ApiResponse<Citation[]>>(
      `${this.API_URL}/aiAnswerCitations/getAllAiAnswerCitationByAnswer`,
      { aiAnswerId },
    );
  }

  createSession(
    payload: CreateSessionRequest,
  ): Observable<ApiResponse<ChatSession>> {
    return this.http.post<ApiResponse<ChatSession>>(
      `${this.API_URL}/querySessions/createNewQuerySession`,
      payload,
    );
  }

  deleteSession(payload: DeleteSessionRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.API_URL}/querySessions/deleteSession`,
      payload,
    );
  }

  renameSession(
    payload: RenameSessionRequest,
  ): Observable<ApiResponse<ChatSession>> {
    return this.http.post<ApiResponse<ChatSession>>(
      `${this.API_URL}/querySessions/renameSession`,
      payload,
    );
  }

  searchSessions(
    payload: SearchSessionRequest,
  ): Observable<ApiResponse<ChatSession[]>> {
    return this.http.post<ApiResponse<ChatSession[]>>(
      `${this.API_URL}/querySessions/searchQuerySession`,
      payload,
    );
  }

  createFeedback(
    payload: CreateFeedbackRequest,
  ): Observable<ApiResponse<AiAnswerFeedback>> {
    return this.http.post<ApiResponse<AiAnswerFeedback>>(
      `${this.API_URL}/aiAnswerFeedbacks/createNewAiAnswerFeedback`,
      payload,
    );
  }

  aiConsulting(
    payload: AiConsultingRequest,
  ): Observable<ApiResponse<AiAnswer>> {
    return this.http.post<ApiResponse<AiAnswer>>(
      `${this.API_URL}/ai/ai-consulting`,
      payload,
    );
  }

  reGenerate(payload: ReGenerateRequest): Observable<ApiResponse<AiAnswer>> {
    return this.http.post<ApiResponse<AiAnswer>>(
      `${this.API_URL}/ai/re-generate`,
      payload,
    );
  }

  createExpertReview(
    payload: CreateExpertReviewRequest,
  ): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.API_URL}/expertReview/create`,
      payload,
    );
  }

  getRandomExpert(
    payload: GetRandomExpertRequest,
  ): Observable<ApiResponse<Expert>> {
    return this.http.post<ApiResponse<Expert>>(
      `${this.API_URL}/users/getRandomExpert`,
      payload,
    );
  }

  getAllExperts(
    payload: GetAllExpertsRequest,
  ): Observable<ApiResponse<Expert[]>> {
    return this.http.post<ApiResponse<Expert[]>>(
      `${this.API_URL}/users/getAllUsersByRoleAndStatus`,
      payload,
    );
  }

  saveSession(payload: SaveSessionRequest): Observable<ApiResponse<Bookmark>> {
    return this.http.post<ApiResponse<Bookmark>>(
      `${this.API_URL}/bookmarks/createBookmark`,
      payload,
    );
  }
}
