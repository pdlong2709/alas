import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  catchError,
  exhaustMap,
  map,
  of,
  switchMap,
  expand,
  first,
  EMPTY,
} from 'rxjs';
import { LegalScenarioService } from '../../services/legal-situation.service';
import * as LegalSituationActions from './legal-situation.action';
import { PageInfo } from '@shared/models/api-response.model';
import { PrecedentResponse } from '@features/models/precedent.model';
import { LegalScenario } from '../../../models/legal-scenario-guest.model';

@Injectable()
export class LegalSituationEffects {
  private actions$ = inject(Actions);

  constructor(private legalScenarioService: LegalScenarioService) {}

  loadLegalScenarios$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.loadLegalScenarios),
      exhaustMap(({ page = 0, size = 5 }) =>
        this.legalScenarioService.getAllLegalScenarios(page, size).pipe(
          map((response) =>
            LegalSituationActions.loadLegalScenariosSuccess({ response }),
          ),
          catchError((error) => {
            console.error('Load legal scenarios error:', error);
            return of(
              LegalSituationActions.loadLegalScenariosFailure({
                error:
                  error?.error?.message || 'Không thể tải danh sách tình huống',
              }),
            );
          }),
        ),
      ),
    ),
  );

  filterScenarios$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.filterScenarios),
      exhaustMap(({ filter }) =>
        this.legalScenarioService.filterScenarios(filter).pipe(
          map((response) =>
            LegalSituationActions.filterScenariosSuccess({ response }),
          ),
          catchError((error) => {
            console.error('Filter scenarios error:', error);
            return of(
              LegalSituationActions.filterScenariosFailure({
                error: error?.error?.message || 'Không thể tìm kiếm tình huống',
              }),
            );
          }),
        ),
      ),
    ),
  );

  loadMoreScenarios$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.loadMoreScenarios),
      switchMap(({ page, size }) => {
        // Get current filter from state (you might need to inject store to get current filter)
        return this.legalScenarioService.getAllLegalScenarios(page, size).pipe(
          map((response) =>
            LegalSituationActions.loadLegalScenariosSuccess({ response }),
          ),
          catchError((error) => {
            console.error('Load more scenarios error:', error);
            return of(
              LegalSituationActions.loadLegalScenariosFailure({
                error: error?.error?.message || 'Không thể tải thêm tình huống',
              }),
            );
          }),
        );
      }),
    ),
  );

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.loadCategories),
      exhaustMap(() =>
        this.legalScenarioService.getAllCategories().pipe(
          map((categories) =>
            LegalSituationActions.loadCategoriesSuccess({ categories }),
          ),
          catchError((error) => {
            console.error('Load categories error:', error);
            return of(
              LegalSituationActions.loadCategoriesFailure({
                error: error?.error?.message || 'Không thể tải danh mục',
              }),
            );
          }),
        ),
      ),
    ),
  );

  loadReferences$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.loadReferences),
      exhaustMap(() =>
        this.legalScenarioService.getAllScenarioReferences().pipe(
          map((references) =>
            LegalSituationActions.loadReferencesSuccess({ references }),
          ),
          catchError((error) => {
            console.error('Load references error:', error);
            return of(
              LegalSituationActions.loadReferencesFailure({
                error: error?.error?.message || 'Không thể tải tham chiếu luật',
              }),
            );
          }),
        ),
      ),
    ),
  );

  getPrecedent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.getPrecedent),
      exhaustMap(() =>
        this.legalScenarioService.getPrecedent().pipe(
          map((response) => {
            const responseData = response.data;
            return LegalSituationActions.getPrecedentSuccess({
              precedents: responseData || [],
            });
          }),
          catchError((error) => {
            console.error('Get precedent error:', error);
            return of(
              LegalSituationActions.getPrecedentFailure({
                error: error?.error?.message || 'Không thể tải án lệ',
              }),
            );
          }),
        ),
      ),
    ),
  );

  filterPrecedent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.filterPrecedent),
      exhaustMap(({ filters }) =>
        this.legalScenarioService.filterPrecedent(filters).pipe(
          map((response) => {
            const responseData = response.data;
            const precedentList = responseData?.content ?? [];
            const pageInfo: PageInfo = {
              totalElements: responseData?.totalElements || 0,
              totalPages: responseData?.totalPages || 0,
              size: responseData?.size || 0,
              number: responseData?.number || 0,
              first: responseData?.first || false,
              last: responseData?.last || false,
              numberOfElements: responseData?.numberOfElements || 0,
              empty: responseData?.empty || false,
            };
            return LegalSituationActions.filterPrecedentSuccess({
              precedents: precedentList,
              pageInfo,
            });
          }),
          catchError((error) => {
            console.error('Filter precedent error:', error);
            return of(
              LegalSituationActions.filterPrecedentFailure({
                error: error?.error?.message || 'Không thể lọc án lệ',
              }),
            );
          }),
        ),
      ),
    ),
  );

  getPrecedentDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.getPrecedentDetail),
      exhaustMap(({ id }) =>
        this.legalScenarioService.getPrecedentDetail(id).pipe(
          map((response) => {
            const responseData = response.data;
            return LegalSituationActions.getPrecedentDetailSuccess({
              precedent: responseData,
            });
          }),
          catchError((error) => {
            console.error('Get precedent detail error:', error);
            return of(
              LegalSituationActions.getPrecedentDetailFailure({
                error: error?.error?.message || 'Không thể tải chi tiết án lệ',
              }),
            );
          }),
        ),
      ),
    ),
  );

  getScenarioDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.getScenarioDetail),
      switchMap(({ id }) =>
        this.legalScenarioService.getScenarioById(id).pipe(
          map((scenario) =>
            LegalSituationActions.getScenarioDetailSuccess({ scenario }),
          ),
          catchError((error) =>
            of(
              LegalSituationActions.getScenarioDetailFailure({
                error:
                  error?.error?.message || 'Không thể tải chi tiết tình huống',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  findAndActivePrecedent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.findAndActivePrecedent),
      switchMap(({ caseId }) => {
        const pageSize = 5;

        // Dùng expand để duyệt từng page tuần tự cho đến khi tìm thấy hoặc hết
        return this.legalScenarioService
          .filterPrecedent({ page: 0, size: pageSize })
          .pipe(
            expand((response, index) => {
              const found = response.data?.content?.find(
                (p: PrecedentResponse) => p.id === caseId,
              );
              if (found || response.data?.last || index >= 19) {
                return EMPTY; // Dừng đệ quy
              }
              const nextPage = (response.data?.number ?? 0) + 1;
              return this.legalScenarioService.filterPrecedent({
                page: nextPage,
                size: pageSize,
              });
            }),
            first((response) => {
              const found = response.data?.content?.find(
                (p: PrecedentResponse) => p.id === caseId,
              );
              return !!found || !!response.data?.last;
            }),
            switchMap((response) => {
              const found = response.data?.content?.find(
                (p: PrecedentResponse) => p.id === caseId,
              );
              if (!found) {
                return of(
                  LegalSituationActions.findAndActivePrecedentFailure({
                    error: 'Không tìm thấy án lệ',
                  }),
                );
              }

              const page = response.data?.number ?? 0;
              const pageInfo = {
                totalElements: response.data?.totalElements || 0,
                totalPages: response.data?.totalPages || 0,
                size: response.data?.size || 0,
                number: page,
                first: response.data?.first || false,
                last: response.data?.last || false,
                numberOfElements: response.data?.numberOfElements || 0,
                empty: response.data?.empty || false,
              };

              // Dispatch filterPrecedentSuccess để cập nhật list + pageInfo trong store
              // rồi dispatch findAndActivePrecedentSuccess để set selected item
              return [
                LegalSituationActions.filterPrecedentSuccess({
                  precedents: response.data?.content ?? [],
                  pageInfo,
                }),
                LegalSituationActions.findAndActivePrecedentSuccess({
                  precedent: found,
                  page,
                }),
              ];
            }),
            catchError((error) =>
              of(
                LegalSituationActions.findAndActivePrecedentFailure({
                  error: error?.error?.message || 'Không thể tìm án lệ',
                }),
              ),
            ),
          );
      }),
    ),
  );

  findAndActiveScenario$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LegalSituationActions.findAndActiveScenario),
      switchMap(({ caseId }) => {
        const pageSize = 5;
        const baseFilter = {
          scenarioNumber: null,
          title: null,
          category: null,
          relatedLaw: null,
          size: pageSize,
        };

        return this.legalScenarioService
          .filterScenarios({ ...baseFilter, page: 0 })
          .pipe(
            expand((response, index) => {
              const found = response.content?.find(
                (s: LegalScenario) => s.id === caseId,
              );
              if (found || response.last || index >= 19) {
                return EMPTY;
              }
              const nextPage = (response.number ?? 0) + 1;
              return this.legalScenarioService.filterScenarios({
                ...baseFilter,
                page: nextPage,
              });
            }),
            first((response) => {
              const found = response.content?.find(
                (s: LegalScenario) => s.id === caseId,
              );
              return !!found || !!response.last;
            }),
            switchMap((response) => {
              const found = response.content?.find(
                (s: LegalScenario) => s.id === caseId,
              );
              if (!found) {
                return of(
                  LegalSituationActions.findAndActiveScenarioFailure({
                    error: 'Không tìm thấy tình huống',
                  }),
                );
              }

              const page = response.number ?? 0;

              return [
                LegalSituationActions.filterScenariosSuccess({ response }),
                LegalSituationActions.findAndActiveScenarioSuccess({
                  scenario: found,
                  page,
                }),
              ];
            }),
            catchError((error) =>
              of(
                LegalSituationActions.findAndActiveScenarioFailure({
                  error: error?.error?.message || 'Không thể tìm tình huống',
                }),
              ),
            ),
          );
      }),
    ),
  );
}
