import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import { PrivacyPolicyService } from '../../services/privacyPolicy.service';
import * as PrivacyPolicyActions from './privacy-policy.action';

@Injectable()
export class PrivacyPolicyEffects {

  action$ = inject(Actions);

  constructor(
    private privacyPolicyService: PrivacyPolicyService
  ) { }

  loadPrivacyPolicies$ = createEffect(() =>
    this.action$.pipe(
      ofType(PrivacyPolicyActions.loadPrivacyPolicies),
      exhaustMap((action) =>
        this.privacyPolicyService
          .getPrivacyPolicyByStatus(action.status)
          .pipe(
            map((policies) =>
              PrivacyPolicyActions.loadPrivacyPoliciesSuccess({ policies })
            ),
            catchError((error) => {
              const errorResponse = error?.error;
              console.error('Load privacy policy error:', errorResponse);
              return of(
                PrivacyPolicyActions.loadPrivacyPoliciesFailure({
                  error:
                    errorResponse?.message ??
                    'Không thể tải chính sách bảo mật',
                })
              );
            })
          )
      )
    )
  );

  filterPrivacyPolicies$ = createEffect(() =>
    this.action$.pipe(
      ofType(PrivacyPolicyActions.filterPrivacyPolicies),
      exhaustMap((action) =>
        this.privacyPolicyService
          .filterPrivacyPolicies({ title: action.searchTerm, effectiveFrom: null, effectiveTo: null, policyStatus: "ACTIVE", version: null, createdBy: null, updatedBy: null })
          .pipe(
            map((filteredPolicies) =>
              PrivacyPolicyActions.filterPrivacyPoliciesSuccess({ filteredPolicies })
            ),
            catchError((error) => {
              const errorResponse = error?.error;
              console.error('Filter privacy policies error:', errorResponse);
              return of(
                PrivacyPolicyActions.filterPrivacyPoliciesFailure({
                  error:
                    errorResponse?.message ??
                    'Không thể lọc chính sách bảo mật',
                })
              );
            })
          )
      )
    )
  );
}