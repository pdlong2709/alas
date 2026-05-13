import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { FilterTermOfServiceRequest, TermOfService } from '../../models/term-of-service.model';
import { ApiResponse } from "../../../shared/models/api-response.model";

@Injectable({
  providedIn: 'root',
})
export class TermOfServiceService {
  private apiUrl = `${environment.apiUrl}/termsOfService`;

  constructor(private http: HttpClient) { }

  getTermOfServiceByStatus(
    status: 'ACTIVE' | 'INACTIVE',
  ): Observable<TermOfService[]> {
    return this.http
      .post<ApiResponse<TermOfService[]>>(`${this.apiUrl}/status`, { status })
      .pipe(map(res => res.data ?? []));
  }

  filterTermOfServices(searchTerm: FilterTermOfServiceRequest): Observable<TermOfService[]> {
    return this.http.post<ApiResponse<TermOfService[]>>(`${this.apiUrl}/filterTermOfServices`, searchTerm)
      .pipe(
        map(res => res.data ?? [])
      );
  }
}
