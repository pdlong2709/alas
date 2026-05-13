import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import { LegalDocumentService } from '../../services/legal-document.service';
import * as LegalDocumentActions from './legal-document.action';

@Injectable()
export class LegalDocumentEffects {
  action$ = inject(Actions);

  constructor(private legalDocumentService: LegalDocumentService) {}

  loadLegalDocuments$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalDocumentActions.loadLegalDocuments),
      exhaustMap((action) =>
        this.legalDocumentService
          .getLegalDocumentsByStatus(action.status, action.page, action.size)
          .pipe(
            map((documents) =>
              LegalDocumentActions.loadLegalDocumentsSuccess({ documents }),
            ),
            catchError((error) => {
              console.error('Load legal documents error:', error);
              return of(
                LegalDocumentActions.loadLegalDocumentsFailure({
                  error: error.message || 'Không thể tải văn bản pháp luật',
                }),
              );
            }),
          ),
      ),
    ),
  );

  loadDocumentHierarchy$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalDocumentActions.loadDocumentHierarchy),
      exhaustMap((action) =>
        this.legalDocumentService.getDocumentHierarchy(action.documentId).pipe(
          map((response: any) => {
            // Map dữ liệu từ API sang đúng interface
            const mappedResponse = {
              ...response,
              data: {
                ...response.data,
                parents:
                  response.data?.parents?.map((p: any) => ({
                    relationshipType: p.relationshipType,
                    relatedDocument: p.document || p.relatedDocument,
                    effectiveDate: p.effectiveDate || null,
                    note: p.note || null,
                  })) || [],
                children:
                  response.data?.children?.map((c: any) => ({
                    relationshipType: c.relationshipType,
                    relatedDocument: c.document || c.relatedDocument,
                    effectiveDate: c.effectiveDate || null,
                    note: c.note || null,
                  })) || [],
              },
            };
            return LegalDocumentActions.loadDocumentHierarchySuccess({
              hierarchy: mappedResponse,
            });
          }),
          catchError((error) => {
            console.error('Load document hierarchy error:', error);
            return of(
              LegalDocumentActions.loadDocumentHierarchyFailure({
                error: error.message || 'Không thể tải mối quan hệ văn bản',
              }),
            );
          }),
        ),
      ),
    ),
  );

  filterLegalDocument$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalDocumentActions.filterLegalDocument),
      exhaustMap((action) =>
        this.legalDocumentService.filterLegalDocument(action.payload).pipe(
          map((response) => {
            if (response.status === 'SUCCESS' && response.data) {
              return LegalDocumentActions.filterLegalDocumentSuccess({
                documents: response.data,
              });
            } else {
              return LegalDocumentActions.filterLegalDocumentFailure({
                error: response.message || 'Lọc văn bản pháp luật thất bại',
              });
            }
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              LegalDocumentActions.filterLegalDocumentFailure({
                error:
                  errorResponse?.message || 'Lọc văn bản pháp luật thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );
}
