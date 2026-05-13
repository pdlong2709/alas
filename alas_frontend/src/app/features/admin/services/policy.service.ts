import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { CreatePrivacyPolicyRequest, DeletePrivacyPolicyRequest, EditPrivacyPolicyRequest, FilterPolicyAdminRequest, PrivacyPolicy, PrivacyPolicyPagingResponse, PrivacyPolicyResponse, PrivacyPolicyStatisticResponse, PublishPrivacyPolicyRequest } from '@features/models/privacy-policy.model';
import { ApiResponse, Page } from '@shared/models/api-response.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PolicyService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/admin/privacyPolicy`;

  filterPrivacyPoliciesAdmin(payload: FilterPolicyAdminRequest): Observable<ApiResponse<Page<PrivacyPolicyPagingResponse>>> {
    return this.http.post<ApiResponse<Page<PrivacyPolicyPagingResponse>>>(`${this.API_URL}/filterPrivacyPolicies`, payload);
  }

  getPrivacyPolicyStatistics(): Observable<ApiResponse<PrivacyPolicyStatisticResponse>> {
    return this.http.get<ApiResponse<PrivacyPolicyStatisticResponse>>(`${this.API_URL}/statistics`);
  }

  createPrivacyPolicy(payload: CreatePrivacyPolicyRequest): Observable<ApiResponse<PrivacyPolicy>> {
    return this.http.post<ApiResponse<PrivacyPolicy>>(`${this.API_URL}/create`, payload);
  }

  editPrivacyPolicy(payload: EditPrivacyPolicyRequest): Observable<ApiResponse<PrivacyPolicy>> {
    return this.http.post<ApiResponse<PrivacyPolicy>>(`${this.API_URL}/edit`, payload);
  }

  deletePrivacyPolicy(payload: DeletePrivacyPolicyRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API_URL}/delete`, payload);
  }

  publishPrivacyPolicy(payload: PublishPrivacyPolicyRequest): Observable<ApiResponse<PrivacyPolicy>> {
    return this.http.post<ApiResponse<PrivacyPolicy>>(`${this.API_URL}/publish`, payload);
  }

  getPrivacyPolicyDetail(privacyPolicyId: number): Observable<ApiResponse<PrivacyPolicy>> {
    return this.http.get<ApiResponse<PrivacyPolicy>>(`${this.API_URL}/detail/${privacyPolicyId}`);
  }
}
