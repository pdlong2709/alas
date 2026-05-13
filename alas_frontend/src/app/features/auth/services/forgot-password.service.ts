import { HttpClient } from "@angular/common/http";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { ApiResponse } from "../../../shared/models/api-response.model";
import { Injectable } from "@angular/core";
import { ForgotPasswordRequest, VerifyOTPRequest } from "../../models/forgot-password.model";

@Injectable({
    providedIn: 'root'
})
export class ForgotPasswordService {
    private readonly API_URL = `${environment.apiUrl}/auth`;

    constructor(
        private http: HttpClient
    ){}

    forgotPassword(payload: ForgotPasswordRequest): Observable<ApiResponse<any>> {
        console.log("Payload in service:", payload);
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/forgotPassword`, payload);
    }

    verifyOtpForgotPassword(payload: VerifyOTPRequest): Observable<ApiResponse<any>>{
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/verifyOtpForgotPassword`, payload);
    }
}