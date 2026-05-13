import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  ApiResponse,
  LegalScenario,
  Category,
  ScenarioReference,
} from '../../models/legal-scenario-guest.model';
import {
  FilterScenarioRequest,
  PageResponse,
} from '../legal-scenario/store/legal-situation.action';
import { ScenarioStatus } from '@shared/enums/legal-scenario.enum';
import {
  FilterPrecedentRequest,
  PrecedentResponse,
} from '@features/models/precedent.model';
import { ScenarioReferenceResponse } from '@features/models/legal-reference.model';
import { Page } from '@shared/models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class LegalScenarioService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/legalScenarios`;
  private readonly precedentUrl = `${environment.apiUrl}/precedents`;

  getAllLegalScenarios(
    page: number = 0,
    size: number = 5,
  ): Observable<PageResponse<LegalScenario>> {
    return this.http
      .post<
        ApiResponse<PageResponse<LegalScenario>>
      >(`${this.baseUrl}/getAllLegalScenarios`, { id: 1, page, size })
      .pipe(map((res) => res.data));
  }

  getAllCategories(): Observable<Category[]> {
    return this.http
      .get<ApiResponse<Category[]>>(`${this.baseUrl}/getAllCategories`)
      .pipe(map((res) => res.data));
  }

  getAllScenarioReferences(): Observable<ScenarioReferenceResponse[]> {
    return this.http
      .get<
        ApiResponse<ScenarioReferenceResponse[]>
      >(`${this.baseUrl}/getAllScenarioReference`)
      .pipe(map((res) => res.data));
  }

  filterScenarios(
    filter: FilterScenarioRequest,
  ): Observable<PageResponse<LegalScenario>> {
    const request = {
      ...filter,
      scenarioStatus: ScenarioStatus.VALID,
      page: filter.page || 0,
      size: filter.size || 5,
    };

    return this.http
      .post<
        ApiResponse<PageResponse<LegalScenario>>
      >(`${this.baseUrl}/filterScenarios`, request)
      .pipe(map((res) => res.data));
  }

  getScenarioById(id: number): Observable<LegalScenario> {
    return this.http
      .post<
        ApiResponse<LegalScenario>
      >(`${this.baseUrl}/getDetailScenario`, { id })
      .pipe(map((res) => res.data));
  }

  getPrecedent(): Observable<ApiResponse<PrecedentResponse[]>> {
    return this.http.get<ApiResponse<PrecedentResponse[]>>(
      `${this.precedentUrl}/valid`,
    );
  }

  filterPrecedent(payload: FilterPrecedentRequest): Observable<ApiResponse<Page<PrecedentResponse>>> {
    return this.http.post<ApiResponse<Page<PrecedentResponse>>>(
      `${this.precedentUrl}/filterPrecedent`,
      payload,
    );
  }

  getPrecedentDetail(id: number): Observable<ApiResponse<PrecedentResponse>> {
    return this.http.post<ApiResponse<PrecedentResponse>>(
      `${this.precedentUrl}/detail`,
      { precedentId: id },
    );
  }
}
