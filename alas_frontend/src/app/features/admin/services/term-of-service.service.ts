import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { CreateTermOfServiceRequest, DeleteTermOfServiceRequest, EditTermOfServiceRequest, FilterPolicyAdminRequest, PublishTermOfServiceRequest, TermOfServicePagingResponse, TermOfServiceResponse, TermOfServiceStatisticResponse } from '@features/models/privacy-policy.model';
import { ApiResponse, Page } from '@shared/models/api-response.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TermOfServiceService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/admin/termsOfService`;

  filterTermsOfServiceAdmin(payload: FilterPolicyAdminRequest): Observable<ApiResponse<Page<TermOfServicePagingResponse>>> {
    return this.http.post<ApiResponse<Page<TermOfServicePagingResponse>>>(`${this.API_URL}/filterTermsOfService`, payload);
  }

  getTermOfServiceStatistics(): Observable<ApiResponse<TermOfServiceStatisticResponse>> {
    return this.http.get<ApiResponse<TermOfServiceStatisticResponse>>(`${this.API_URL}/statistics`);
  }

  createTermOfService(payload: CreateTermOfServiceRequest): Observable<ApiResponse<TermOfServiceResponse>> {
    return this.http.post<ApiResponse<TermOfServiceResponse>>(`${this.API_URL}/create`, payload);
  }

  editTermOfService(payload: EditTermOfServiceRequest): Observable<ApiResponse<TermOfServiceResponse>> {
    return this.http.post<ApiResponse<TermOfServiceResponse>>(`${this.API_URL}/edit`, payload);
  }

  deleteTermOfService(payload: DeleteTermOfServiceRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API_URL}/delete`, payload);
  }

  publishTermOfService(payload: PublishTermOfServiceRequest): Observable<ApiResponse<TermOfServiceResponse>> {
    return this.http.post<ApiResponse<TermOfServiceResponse>>(`${this.API_URL}/publish`, payload);
  }

  getTermOfServiceDetail(termOfServiceId: number): Observable<ApiResponse<TermOfServiceResponse>>{
    return this.http.get<ApiResponse<TermOfServiceResponse>>(`${this.API_URL}/detail/${termOfServiceId}`);
  }
}
