import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DocumentInfo, LawDetailApiResponse } from '../../models/legal-document-detail.model';

@Injectable({
  providedIn: 'root',
})
export class LegalDocumentDetailService {
  private apiUrl = `${environment.apiUrl}/legalDocument/detail/status`;

  constructor(private http: HttpClient) {}

  getLegalDocumentDetail(
    id: number
  ): Observable<DocumentInfo> {
    return this.http
      .post<LawDetailApiResponse>(this.apiUrl, { id })
      .pipe(
        map(response => {
          if (response.status === 'SUCCESS') {
            return response.data;
          }
          throw new Error(response.message || 'Không thể tải chi tiết văn bản pháp luật');
        })
      );
  }
}