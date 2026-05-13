import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { ExpertDetailRequest, ExpertDetailResponse, UserDetailRequest, UserDetailResponse } from "@features/models/user.model";
import { ApiResponse } from "@shared/models/api-response.model";
import { map, Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class ProfileService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/users`;

    getUserProfile(): Observable<ApiResponse<UserDetailResponse>> {
        return this.http.get<ApiResponse<UserDetailResponse>>(`${this.API_URL}/userDetail`);
    }

    getExpertDetail(): Observable<ApiResponse<ExpertDetailResponse>> {
        return this.http.get<ApiResponse<ExpertDetailResponse>>(`${this.API_URL}/expertDetail`);
    }

    updateUserDetail(userInfo: UserDetailRequest, avatar?: File): Observable<ApiResponse<UserDetailResponse>> {
        const formData = new FormData();
        // Đóng gói userInfo thành JSON và thêm vào formData dưới dạng Blob theo backend
        // @RequestPart("userInfo") UserDetailRequest userDetailRequest,
        // @RequestPart("avatar") MultipartFile avatar)
        formData.append(
            'userInfo',
            new Blob([JSON.stringify(userInfo)], {
                type: 'application/json'
            })
        )
        // Nếu có avatar mới, thêm vào formData, nếu không có thì giữ nguyên avatar cũ (backend sẽ xử lý)
        if (avatar) {
            formData.append('avatar', avatar);
        }

        return this.http.post<ApiResponse<UserDetailResponse>>(`${this.API_URL}/updateUserDetail`, formData);
    }

    updateExpertDetail(payload: ExpertDetailRequest): Observable<ApiResponse<ExpertDetailResponse>> {
        return this.http.post<ApiResponse<ExpertDetailResponse>>(`${this.API_URL}/updateExpertDetail`, payload);
    }
}