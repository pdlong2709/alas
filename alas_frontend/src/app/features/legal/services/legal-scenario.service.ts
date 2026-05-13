import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { FilterScenarioRequest, LegalCategoryResponse, LegalScenario } from '../../models/legal-scenario.model';
import { Page } from '@shared/models/api-response.model';
import { ApiResponse } from '@shared/models/api-response.model';
import { ScenarioReference } from '@features/models/legal-scenario-guest.model';

@Injectable({
    providedIn: 'root',
})
export class LegalScenarioService {
    private apiUrl = `${environment.apiUrl}/legalScenarios`;

    constructor(private http: HttpClient) { }

    getAllScenarios(
        page: number,
        size: number
    ): Observable<Page<LegalScenario>> {
        return this.http.post<ApiResponse<Page<LegalScenario>>>(
            `${this.apiUrl}/getAllLegalScenarios`,
            { page, size }
        ).pipe(
            map(res => res.data!)
        );
    }


    getDetail(id: number) {
        return this.http.post<ApiResponse<LegalScenario>>(
            `${this.apiUrl}/getDetailScenario`,
            { id }
        ).pipe(
            map(res => res.data!)
        );
    }

    filterScenarios(payload: FilterScenarioRequest): Observable<ApiResponse<Page<LegalScenario>>> {
        return this.http.post<ApiResponse<Page<LegalScenario>>>(
            `${this.apiUrl}/filterScenarios`,
            payload
        );
    }

    getAllCategories(): Observable<ApiResponse<LegalCategoryResponse[]>> {
        return this.http.get<ApiResponse<LegalCategoryResponse[]>>(`${this.apiUrl}/getAllCategories`);
    }
}
