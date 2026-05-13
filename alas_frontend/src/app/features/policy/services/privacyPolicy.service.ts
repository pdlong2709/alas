import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { FilterPrivacyPolicyRequest, PrivacyPolicy } from '../../models/privacy-policy.model';
import { ApiResponse } from "../../../shared/models/api-response.model";

@Injectable({
  providedIn: 'root',
})
export class PrivacyPolicyService {
  private apiUrl = `${environment.apiUrl}/privacyPolicy`;

  constructor(private http: HttpClient) { }

  getPrivacyPolicyByStatus(
    status: 'ACTIVE' | 'INACTIVE'
  ): Observable<PrivacyPolicy[]> {
    return this.http
      .post<ApiResponse<PrivacyPolicy[]>>(`${this.apiUrl}/status`, { status })
      .pipe(
        map(res => res.data ?? [])
      );
  }

  filterPrivacyPolicies(searchTerm: FilterPrivacyPolicyRequest): Observable<PrivacyPolicy[]> {
    return this.http.post<ApiResponse<PrivacyPolicy[]>>(`${this.apiUrl}/filterPrivacyPolicies`, searchTerm)
      .pipe(
        map(res => res.data ?? [])
      );
  }
}
