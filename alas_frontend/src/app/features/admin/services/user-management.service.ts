import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { ApiResponse, Page } from "@shared/models/api-response.model";
import { ExpertDetailResponse, FilterUserRequest, NewAccountResponse, UserAccountCreateRequest, UserBanRequest, UserDetailResponse, UserStatisticResponse, UserUnbanRequest } from "@features/models/user.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class UserManagementService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/admin/users`;

    banUser(payload: UserBanRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/ban`, payload);
    }

    unbanUser(payload: UserUnbanRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/unban`, payload);
    }

    filterUser(payload: FilterUserRequest): Observable<ApiResponse<Page<UserDetailResponse>>> {
        return this.http.post<ApiResponse<Page<UserDetailResponse>>>(`${this.API_URL}/filterUser`, payload);
    }
    
    createAccount(payload: UserAccountCreateRequest): Observable<ApiResponse<NewAccountResponse>> {
        return this.http.post<ApiResponse<NewAccountResponse>>(`${this.API_URL}/createAccount`, payload);
    }

    getUserStatistics(): Observable<ApiResponse<UserStatisticResponse>>{
        return this.http.get<ApiResponse<UserStatisticResponse>>(`${this.API_URL}/getUserStatistics`);
    }

    getExpertDetail(userId: number): Observable<ApiResponse<ExpertDetailResponse>> {
        return this.http.get<ApiResponse<ExpertDetailResponse>>(`${this.API_URL}/getExpertDetail/${userId}`);
    }
}
