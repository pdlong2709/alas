import { HttpClient, HttpHeaders } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import {
    CreatePrecedentRequest,
    DeletePrecedentRequest,
    EditPrecedentRequest,
    FilterPrecedentAdminRequest,
    PrecedentFilterResponse,
    PrecedentResponse,
    PrecedentStatisticResponse,
    PublishPrecedentRequest,
} from "@features/models/precedent.model";
import { ApiResponse, Page } from "@shared/models/api-response.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class PrecedentService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/admin/precedents`;
    private readonly API_URL_PUBLIC = `${environment.apiUrl}/precedents`;
    private readonly SKIP_LOADING_OPTIONS = {
        headers: new HttpHeaders({ 'X-Skip-Loading': 'true' })
    };

    filterPrecedentAdmin(payload: FilterPrecedentAdminRequest): Observable<ApiResponse<Page<PrecedentFilterResponse>>> {
        return this.http.post<ApiResponse<Page<PrecedentFilterResponse>>>(`${this.API_URL}/filterPrecedent`, payload);
    }

    createPrecedent(payload: CreatePrecedentRequest): Observable<ApiResponse<PrecedentResponse>> {
        return this.http.post<ApiResponse<PrecedentResponse>>(`${this.API_URL}/createPrecedent`, payload);
    }

    editPrecedent(payload: EditPrecedentRequest): Observable<ApiResponse<PrecedentResponse>> {
        return this.http.post<ApiResponse<PrecedentResponse>>(`${this.API_URL}/editPrecedent`, payload);
    }

    getPrecedentDetail(precedentId: number): Observable<ApiResponse<PrecedentResponse>> {
        return this.http.post<ApiResponse<PrecedentResponse>>(`${this.API_URL_PUBLIC}/detail`, { precedentId });
    }

    deletePrecedent(payload: DeletePrecedentRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/deletePrecedent`, payload);
    }

    publishPrecedent(payload: PublishPrecedentRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/publishPrecedent`, payload);
    }

    unPublishPrecedent(payload: PublishPrecedentRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/unPublishPrecedent`, payload);
    }

    getPrecedentStatistics(): Observable<ApiResponse<PrecedentStatisticResponse>> {
        return this.http.get<ApiResponse<PrecedentStatisticResponse>>(`${this.API_URL}/statistics`, this.SKIP_LOADING_OPTIONS);
    }
}