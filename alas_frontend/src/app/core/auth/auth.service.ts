import { isPlatformBrowser } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { inject, Injectable, PLATFORM_ID } from "@angular/core";
import { Router } from "@angular/router";
import { map, Observable } from "rxjs";
import { ApiResponse } from "../../shared/models/api-response.model";
import { loginGoogleRequest, loginResponse } from "./auth.model";
import { environment } from "../../../environments/environment";
import { LocalStorageEnum } from "../../shared/enums/local-storage.enum";


@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID); // Check xem có đang ở trên trình duyệt hay không (server-side rendering)
    private API_URL = `${environment.apiUrl}/auth`;

    // --- Authentication API calls ---
    login(payload: { email: string, password: string }): Observable<loginResponse> {
        return this.http.post<ApiResponse<loginResponse>>(
            `${this.API_URL}/login`,
            payload,
            { withCredentials: true } // gửi credentials (cookie) để backend có thể set cookie phiên làm việc
        ).pipe(
            map((response) => {
                return response.data!;
            })
        )
    }

    loginWithGoogle(payload: loginGoogleRequest): Observable<loginResponse> {
        return this.http.post<ApiResponse<loginResponse>>(
            `${this.API_URL}/googleLogin`,
            payload,
            { withCredentials: true }
        ).pipe(
            map((response) => {
                return response.data!;
            })
        )
    }

    refreshToken(): Observable<loginResponse> {
        return this.http.post<ApiResponse<loginResponse>>(
            `${this.API_URL}/refreshToken`,
            {},
            { withCredentials: true }
        ).pipe(
            map((response) => {
                return response.data!;
            })
        )
    }

    logout(): Observable<void> {
        return this.http.post<ApiResponse<null>>(
            `${this.API_URL}/logout`,
            {},
            { withCredentials: true }
        ).pipe(
            map(() => void 0)
        );
    }

    // --- Token management ---
    getToken(): string | null {
        // Chỉ lấy token khi đang ở trên trình duyệt
        if (isPlatformBrowser(this.platformId)) {
            return localStorage.getItem(LocalStorageEnum.ACCESS_TOKEN);
        }
        return null;
    }

    setToken(token: string): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem(LocalStorageEnum.ACCESS_TOKEN, token);
        }
    }

    removeToken(): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem(LocalStorageEnum.ACCESS_TOKEN);
        }
    }

    setRememberUser(user: { email: string, password: string }): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem(LocalStorageEnum.REMEMBER_USER, JSON.stringify(user));
        }
    }

    removeRememberUser(): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem(LocalStorageEnum.REMEMBER_USER);
        }
    }

    getRememberUser(): { email: string, password: string } | null {
        if (isPlatformBrowser(this.platformId)) {
            const userData = localStorage.getItem(LocalStorageEnum.REMEMBER_USER);
            return userData ? JSON.parse(userData) : null;
        }
        return null;
    }

    // --- Helper ---
    isAuthnenticated(): boolean {
        return !!this.getToken();
    }


}