import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap } from 'rxjs';

import { LegalDocumentDetailService } from '../../services/legal-document-detail.service';
import * as LegalDocumentDetailActions from './legal-document-detail.action';

@Injectable()
export class LegalDocumentDetailEffects {
  action$ = inject(Actions);

  constructor(
    private legalDocumentDetailService: LegalDocumentDetailService
  ) {}

  loadLegalDocumentDetail$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalDocumentDetailActions.loadLegalDocumentDetail),
      switchMap((action) =>
        this.legalDocumentDetailService
          .getLegalDocumentDetail(action.id)
          .pipe(
            map((document) =>
              LegalDocumentDetailActions.loadLegalDocumentDetailSuccess({ document })
            ),
            catchError((error) => {
              console.error('Load legal document detail error:', error);
              return of(
                LegalDocumentDetailActions.loadLegalDocumentDetailFailure({
                  error: error.message || 'Không thể tải chi tiết văn bản pháp luật',
                })
              );
            })
          )
      )
    )
  );
}