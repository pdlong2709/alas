import { inject, Injectable } from "@angular/core";
import * as LegalScenarioActions from "./legal-scenario.action";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, exhaustMap, map, of, switchMap, tap } from "rxjs";
import { LegalScenarioService } from "@features/legal/services/legal-scenario.service";
import { Page, PageInfo } from "@shared/models/api-response.model";
import { LegalScenario } from "@features/models/legal-scenario.model";

@Injectable()
export class LegalScenarioEffects {
  private action$ = inject(Actions);
  private legalScenarioService = inject(LegalScenarioService);

  loadLegalScenarios$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalScenarioActions.loadLegalScenarios),
      exhaustMap(({ page = 0, size = 3 }) =>
        this.legalScenarioService.getAllScenarios(page, size).pipe(
          map((pageResp) =>
            LegalScenarioActions.loadLegalScenariosSuccess({ page: pageResp })
          ),
          catchError((error) =>
            of(
              LegalScenarioActions.loadLegalScenariosFailure({
                error: error?.message || 'Failed to load legal scenarios',
              })
            )
          )
        )
      )
    )
  );

  loadLegalScenarioById$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalScenarioActions.loadLegalScenarioById),
      exhaustMap(({ id }) =>
        this.legalScenarioService.getDetail(id).pipe(
          map((scenario) =>
            LegalScenarioActions.loadLegalScenarioByIdSuccess({ scenario })
          ),
          catchError((error) =>
            of(
              LegalScenarioActions.loadLegalScenarioByIdFailure({
                error: error?.message || 'Failed to load legal scenario',
              })
            )
          )
        )
      )
    )
  );

  filterScenarios$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalScenarioActions.filterScenarios),
      switchMap(({ payload }) =>
        this.legalScenarioService.filterScenarios(payload).pipe(
          map((response) => {
            const page = response.data;
            return LegalScenarioActions.filterScenariosSuccess({
              payload: page!
            });
          }),
          catchError((error) =>
            of(
              LegalScenarioActions.filterScenariosFailure({
                error: error?.error?.message || 'Lọc tình huống pháp lý thất bại'
              })
            )
          )
        )
      )
    )
  );

  getAllCategories$ = createEffect(() =>
    this.action$.pipe(
      ofType(LegalScenarioActions.getAllCategories),
      exhaustMap((action) =>
        this.legalScenarioService.getAllCategories().pipe(
          map((response) => {
            const categories = response.data;
            return LegalScenarioActions.getAllCategoriesSuccess({ categories: categories || null });
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(LegalScenarioActions.getAllCategoriesFailure({ error: errorResponse?.message || 'Lấy danh sách loại tình huống pháp lý thất bại' }));
          })
        )
      )
    )
  );
}
