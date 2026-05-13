import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import { TermOfServiceService } from '../../services/termOfService.service';
import * as TermOfServiceActions from './term-of-service.action';

@Injectable()
export class TermOfServiceEffects {

  action$ = inject(Actions);

  constructor(
    private termOfServiceService: TermOfServiceService
  ) { }

  loadTermOfServices$ = createEffect(() =>
    this.action$.pipe(
      ofType(TermOfServiceActions.loadTermOfServices),
      exhaustMap((action) =>
        this.termOfServiceService
          .getTermOfServiceByStatus(action.status)
          .pipe(
            map((services) =>
              TermOfServiceActions.loadTermOfServicesSuccess({ services })
            ),
            catchError((error) => {
              const errorResponse = error?.error;
              console.error('Load term of service error:', errorResponse);
              return of(
                TermOfServiceActions.loadTermOfServicesFailure({
                  error:
                    errorResponse?.message ??
                    'Không thể tải điều khoản sử dụng',
                })
              );
            })
          )
      )
    )
  );

  filterTermOfServices$ = createEffect(() =>
    this.action$.pipe(
      ofType(TermOfServiceActions.filterTermOfServices),
      exhaustMap((action) =>
        this.termOfServiceService.filterTermOfServices({
          title: action.searchTerm,
          effectiveFrom: null,
          effectiveTo: null,
          policyStatus: "ACTIVE",
          version: null,
          createdBy: null,
          updatedBy: null,
        }).pipe(
          map((filteredServices) =>
            TermOfServiceActions.filterTermOfServicesSuccess({ filteredServices })
          ),
          catchError((error) => {
            const errorResponse = error?.error;
            console.error('Filter term of service error:', errorResponse);
            return of(
              TermOfServiceActions.filterTermOfServicesFailure({
                error:
                  errorResponse?.message ??
                  'Không thể lọc điều khoản sử dụng',
              })
            );
          })
        )
      )
    )
  );
}