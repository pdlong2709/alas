import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import {
  ApiResponse,
  DocumentHierarchyData,
  CreateRelationshipRequest,
  UpdateRelationshipRequest,
  GetAllRelationshipRequest,
  CreateRelationshipResponse,
  UpdateRelationshipResponse,
  DeleteRelationshipResponse,
  SubRelationshipResponse,
  CreateSubRelationshipRequest,
  UpdateSubRelationshipRequest,
  GetUnitRelationshipsRequest,
  GetUnitRelationshipsResponse,
} from '@features/models/document-relationship.model';

@Injectable({ providedIn: 'root' })
export class DocumentRelationshipService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/references`;

  getAllRelationships(documentId: number): Observable<any> {
    return this.http.post(`${this.API_URL}/getAllRelationships`, { documentId });
  }

  createRelationship(request: CreateRelationshipRequest): Observable<any> {
    return this.http.post(`${this.API_URL}/createRelationship`, request);
  }

  updateRelationship(request: UpdateRelationshipRequest): Observable<any> {
    return this.http.post(`${this.API_URL}/updateRelationship`, request);
  }

  deleteRelationship(relationshipId: number): Observable<any> {
    return this.http.post(`${this.API_URL}/deleteRelationship`, {
      relationshipId,
    });
  }

  getSubRelationships(mainRelationshipId: number): Observable<any> {
    return this.http.post(`${this.API_URL}/getSubRelationships`, {
      mainRelationshipId,
    });
  }

  createSubRelationship(
    request: CreateSubRelationshipRequest,
  ): Observable<any> {
    return this.http.post(`${this.API_URL}/createSubRelationship`, request);
  }

  updateSubRelationship(
    request: UpdateSubRelationshipRequest,
  ): Observable<any> {
    return this.http.post(`${this.API_URL}/updateSubRelationship`, request);
  }

  deleteSubRelationship(mappingId: number, groupId: number): Observable<any> {
    return this.http.post(`${this.API_URL}/deleteSubRelationship`, {
      mappingId,
      groupId,
    });
  }

  getUnitRelationships(documentId: number): Observable<any> {
    return this.http.post(`${this.API_URL}/getUnitRelationships`, {
      documentId,
    });
  }
}
