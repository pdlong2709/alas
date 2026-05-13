import { isPlatformBrowser } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { inject, Injectable, PLATFORM_ID } from "@angular/core";
import { Router } from "@angular/router";
import { map, Observable } from "rxjs";
import { environment } from "../../../../environments/environment";
import { UserProfile } from "../../../shared/models/user-profile.model";
import { ApiResponse } from "../../../shared/models/api-response.model";
import { UserDetailResponse } from "@features/models/user.model";
@Injectable({
    providedIn: 'root'
})
export class UserService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID); // Check xem có đang ở trên trình duyệt hay không (server-side rendering)
    private TOKEN_KEY = 'token';
    private API_URL = `${environment.apiUrl}/users`;
    getUserProfile(): Observable<ApiResponse<UserDetailResponse>> {
        return this.http.get<ApiResponse<UserDetailResponse>>(`${this.API_URL}/userDetail`)
            .pipe(
                map((response) => {
                    return response;
                })
            )
    }
}