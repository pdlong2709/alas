import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { EditItemReferenceScenarioRequest, EditListReferenceScenarioRequest, ScenarioReferenceRequest, ScenarioReferenceResponse } from "@features/models/legal-reference.model";
import { AssignScenarioToAIRequest, CountScenarioByStatusRequest, CountScenarioByStatusResponse, CreateEditSubmitScenarioResponse, CreateScenarioRequest, DeleteScenarioRequest, DetailScenarioRequest, EditScenarioRequest, FilterScenarioRequest, LegalCategoryResponse, LegalScenario, LegalScenarioByUserRequest, RelatedLaw, SubmitScenarioRequest, UnAssignScenarioToAIRequest } from "@features/models/legal-scenario.model";
import { ApiResponse, Page } from "@shared/models/api-response.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: "root"
})
export class LegalCaseManagementService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/legalScenarios`;

    getAllLegalScenariosByUser(payload: LegalScenarioByUserRequest): Observable<ApiResponse<Page<LegalScenario>>> {
        return this.http.post<ApiResponse<Page<LegalScenario>>>(`${this.API_URL}/getAllScenariosByUser`, payload);
    }

    getAllCategories(): Observable<ApiResponse<LegalCategoryResponse[]>> {
        return this.http.get<ApiResponse<LegalCategoryResponse[]>>(`${this.API_URL}/getAllCategories`);
    }

    getAllScenarioReference(): Observable<ApiResponse<RelatedLaw[]>> {
        return this.http.get<ApiResponse<RelatedLaw[]>>(`${this.API_URL}/getAllScenarioReference`);
    }

    filterScenarios(payload: FilterScenarioRequest): Observable<ApiResponse<Page<LegalScenario>>> {
        return this.http.post<ApiResponse<Page<LegalScenario>>>(`${this.API_URL}/filterScenarios`, payload);
    }

    createScenario(payload: CreateScenarioRequest): Observable<ApiResponse<CreateEditSubmitScenarioResponse>> {
        return this.http.post<ApiResponse<CreateEditSubmitScenarioResponse>>(`${this.API_URL}/createScenario`, payload);
    }

    deleteScenario(payload: DeleteScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/deleteScenario`, payload);
    }

    submitScenario(payload: SubmitScenarioRequest): Observable<ApiResponse<CreateEditSubmitScenarioResponse>> {
        return this.http.post<ApiResponse<CreateEditSubmitScenarioResponse>>(`${this.API_URL}/submitScenario`, payload);
    }

    countScenarioByStatus(payload: CountScenarioByStatusRequest): Observable<ApiResponse<CountScenarioByStatusResponse[]>> {
        return this.http.post<ApiResponse<CountScenarioByStatusResponse[]>>(`${this.API_URL}/countScenarioByStatus`, payload);
    }

    assignScenarioToAI(payload: AssignScenarioToAIRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/assignScenarioToAI`, payload);
    }

    unAssignScenarioToAI(payload: UnAssignScenarioToAIRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/unAssignScenarioToAI`, payload);
    }

    createScenarioLegalReference(payload: ScenarioReferenceRequest) {
        return this.http.post<ApiResponse<ScenarioReferenceResponse>>(`${this.API_URL}/createScenarioLegalReference`, payload);
    }

    getDetailScenario(payload: DetailScenarioRequest): Observable<ApiResponse<LegalScenario>> {
        return this.http.post<ApiResponse<LegalScenario>>(`${this.API_URL}/getDetailScenario`, payload);
    }

    editScenario(payload: EditScenarioRequest): Observable<ApiResponse<CreateEditSubmitScenarioResponse>> {
        return this.http.post<ApiResponse<CreateEditSubmitScenarioResponse>>(`${this.API_URL}/editScenario`, payload);
    }

    editListReferenceScenario(payload: EditListReferenceScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/editListReferenceScenario`, payload);
    }

    editItemReferenceScenario(payload: EditItemReferenceScenarioRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/editItemReferenceScenario`, payload);
    }
}