// document-relationship.effect.ts
import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { DocumentRelationshipService } from '../../services/document-relationship.service';
import { LegalDocumentManagementService } from '../../services/legal-document-management.service';
import { ToastService } from '@shared/components/toast/toast.service';
import * as DocumentRelationshipActions from './document-relationship.action';

@Injectable()
export class DocumentRelationshipEffects {
  private actions$ = inject(Actions);
  private relationshipService = inject(DocumentRelationshipService);
  private legalDocService = inject(LegalDocumentManagementService);
  private toastService = inject(ToastService);

  loadDocuments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.loadDocuments),
      exhaustMap(() =>
        this.legalDocService
          .findAllValidLegalDocument({ page: 0, size: 1000 })
          .pipe(
            map((response: any) => {
              const pageData = response?.data;
              const content = pageData?.content ?? [];
              const documents = Array.isArray(content) ? content.flat() : [];
              return DocumentRelationshipActions.loadDocumentsSuccess({
                documents,
              });
            }),
            catchError((error: any) => {
              const errorMessage =
                error?.error?.message || 'Không thể tải danh sách văn bản';
              this.toastService.error(errorMessage);
              return of(
                DocumentRelationshipActions.loadDocumentsFailure({
                  error: errorMessage,
                }),
              );
            }),
          ),
      ),
    ),
  );

  loadRelationships$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.loadRelationships),
      exhaustMap(({ documentId }) =>
        this.relationshipService.getAllRelationships(documentId).pipe(
          map((response: any) =>
            DocumentRelationshipActions.loadRelationshipsSuccess({
              relationships: response.data,
            }),
          ),
          catchError((error: any) => {
            const errorMessage =
              error?.error?.message || 'Không thể tải quan hệ văn bản';
            this.toastService.error(errorMessage);
            return of(
              DocumentRelationshipActions.loadRelationshipsFailure({
                error: errorMessage,
              }),
            );
          }),
        ),
      ),
    ),
  );

  createRelationship$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.createRelationship),
      exhaustMap(({ request }) =>
        this.relationshipService.createRelationship(request).pipe(
          map((response: any) => {
            this.toastService.success(
              response?.data?.message || 'Tạo quan hệ thành công',
            );
            return DocumentRelationshipActions.createRelationshipSuccess({
              response: response.data,
            });
          }),
          catchError((error: any) => {
            const errorMessage =
              error?.error?.message || 'Không thể tạo quan hệ';
            this.toastService.error(errorMessage);
            return of(
              DocumentRelationshipActions.createRelationshipFailure({
                error: errorMessage,
              }),
            );
          }),
        ),
      ),
    ),
  );

  createRelationshipSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.createRelationshipSuccess),
      map(({ response }) => {
        const documentId = (window as any).currentDocumentId;
        if (documentId) {
          return DocumentRelationshipActions.loadRelationships({ documentId });
        }
        return { type: 'NO_ACTION' };
      }),
    ),
  );

  updateRelationship$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.updateRelationship),
      exhaustMap(({ request }) =>
        this.relationshipService.updateRelationship(request).pipe(
          map((response: any) => {
            this.toastService.success(
              response?.data?.message || 'Cập nhật quan hệ thành công',
            );
            return DocumentRelationshipActions.updateRelationshipSuccess({
              response: response.data,
              relationshipId: request.relationshipId,
              newType: request.relationshipType,
            });
          }),
          catchError((error: any) => {
            const errorMessage =
              error?.error?.message || 'Không thể cập nhật quan hệ';
            this.toastService.error(errorMessage);
            return of(
              DocumentRelationshipActions.updateRelationshipFailure({
                error: errorMessage,
              }),
            );
          }),
        ),
      ),
    ),
  );

  updateRelationshipSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.updateRelationshipSuccess),
      map(() => {
        const documentId = (window as any).currentDocumentId;
        if (documentId) {
          return DocumentRelationshipActions.loadRelationships({ documentId });
        }
        return { type: 'NO_ACTION' };
      }),
    ),
  );

  deleteRelationship$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.deleteRelationship),
      exhaustMap(({ relationshipId }) =>
        this.relationshipService.deleteRelationship(relationshipId).pipe(
          map((response: any) => {
            this.toastService.success(
              response?.data?.message || 'Xóa quan hệ thành công',
            );
            return DocumentRelationshipActions.deleteRelationshipSuccess({
              relationshipId,
            });
          }),
          catchError((error: any) => {
            const errorMessage =
              error?.error?.message || 'Không thể xóa quan hệ';
            this.toastService.error(errorMessage);
            return of(
              DocumentRelationshipActions.deleteRelationshipFailure({
                error: errorMessage,
              }),
            );
          }),
        ),
      ),
    ),
  );

  deleteRelationshipSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentRelationshipActions.deleteRelationshipSuccess),
      map(() => {
        const documentId = (window as any).currentDocumentId;
        if (documentId) {
          return DocumentRelationshipActions.loadRelationships({ documentId });
        }
        return { type: 'NO_ACTION' };
      }),
    ),
  );
}
