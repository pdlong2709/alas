import { HttpClient } from "@angular/common/http";
import { environment } from "../../../../environments/environment";
import { RegisterRequest, RegisterResponse, VerifyOTPRequest } from "../../models/register.model";
import { Observable } from "rxjs";
import { ApiResponse } from "../../../shared/models/api-response.model";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class RegisterService {
    private readonly API_URL = `${environment.apiUrl}/auth`;

    constructor(
        private http: HttpClient
    ){}

    register(payload: RegisterRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL}/register`, payload);
    }

    verifyOtp(payload: VerifyOTPRequest): Observable<ApiResponse<RegisterResponse>>{
        return this.http.post<ApiResponse<RegisterResponse>>(`${this.API_URL}/verifyOtp`, payload);
    }
}