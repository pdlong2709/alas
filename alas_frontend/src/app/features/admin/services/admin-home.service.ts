import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { ProcessingTimeStatisticsRequest, TimeSeriesResponse } from "@features/models/admin-statistc.model";
import { ApiResponse } from "@shared/models/api-response.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class AdminHomeService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}`;

    // TODO: Thay thế response type và endpoint khi có API thật
    getDashboardStats(): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.API_URL}/admin/dashboard/stats`);
    }

    getProcessingTimeStatistics(payload: ProcessingTimeStatisticsRequest): Observable<ApiResponse<TimeSeriesResponse[]>> {
        return this.http.post<ApiResponse<TimeSeriesResponse[]>>(
            `${this.API_URL}/aiAnswers/statistics/processing-time`,
            payload
        );
    }
}
