import { HttpClient, HttpHeaders } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { ApiResponse, Page } from "@shared/models/api-response.model";
import { AdminLegalScenarioResponse, ApproveScenarioRequest, CountScenarioByStatusResponse, FilterScenarioRequest, HandleRequestDeleteScenarioRequest, HandleRequestUnassignScenarioRequest, LegalScenario, RejectScenarioRequest } from "@features/models/legal-scenario.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class LegalScenarioManagementService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/admin/legalScenarios`;
    private readonly SKIP_LOADING_OPTIONS = {
        headers: new HttpHeaders({ 'X-Skip-Loading': 'true' })
    };

    filterScenarios(payload: FilterScenarioRequest): Observable<ApiResponse<Page<AdminLegalScenarioResponse>>> {
        return this.http.post<ApiResponse<Page<AdminLegalScenarioResponse>>>(`${this.API_URL}/filterScenarios`, payload);
    }

    rejectLegalScenario(payload: RejectScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/reject`, payload);
    }

    approveLegalScenario(payload: ApproveScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/approve`, payload);
    }

    countScenarioByStatus(): Observable<ApiResponse<CountScenarioByStatusResponse[]>>{
        return this.http.get<ApiResponse<CountScenarioByStatusResponse[]>>(`${this.API_URL}/countByStatus`, this.SKIP_LOADING_OPTIONS);
    }

    handleRequestDeleteScenario(payload: HandleRequestDeleteScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/handleRequestDeleteScenario`, payload);
    }

    handleRequestUnassignScenario(payload: HandleRequestUnassignScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/handleRequestUnassignScenario`, payload);
    }
}
