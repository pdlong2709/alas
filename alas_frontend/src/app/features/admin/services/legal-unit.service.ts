import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

export interface Chapter {
  id: number;
  chapterNumber: number;
  title: string;
  summary: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface Section {
  id: number;
  sectionNumber: number;
  title: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface Article {
  id: number;
  articleNumber: number;
  title: string;
  content: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface Clause {
  id: number;
  clauseNumber: string;
  content: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
  isPoint?: boolean;
  articleId?: number; 
}

@Injectable({ providedIn: 'root' })
export class LegalUnitService {
  private http = inject(HttpClient);
  private readonly API = `${environment.apiUrl}`;

  getChapters(documentTitle: string): Observable<ApiResponse<Chapter[]>> {
    return this.http.post<ApiResponse<Chapter[]>>(
      `${this.API}/legalChapters/getAllChaptersByDocument`,
      { documentTitle },
    );
  }

  getSections(
    documentTitle: string,
    chapterNumber: number,
  ): Observable<ApiResponse<Section[]>> {
    return this.http.post<ApiResponse<Section[]>>(
      `${this.API}/legalSections/getAllSectionsByChapter`,
      { documentTitle, chapterNumber },
    );
  }

  getArticles(
    documentTitle: string,
    chapterNumber?: number,
    sectionNumber?: number,
  ): Observable<ApiResponse<Article[]>> {
    return this.http.post<ApiResponse<Article[]>>(
      `${this.API}/legalArticles/getAllArticlesBySection`,
      { documentTitle, chapterNumber, sectionNumber },
    );
  }

  getArticlesByDocument(
    documentTitle: string,
  ): Observable<ApiResponse<Article[]>> {
    return this.http.post<ApiResponse<Article[]>>(
      `${this.API}/legalArticles/getAllArticlesByDocument`,
      { documentTitle },
    );
  }

  getClauses(
    documentTitle: string,
    chapterNumber?: number,
    sectionNumber?: number,
    articleNumber?: number,
  ): Observable<ApiResponse<Clause[]>> {
    return this.http.post<ApiResponse<Clause[]>>(
      `${this.API}/legalClauses/getAllClausesByArticle`,
      { documentTitle, chapterNumber, sectionNumber, articleNumber },
    );
  }
}
