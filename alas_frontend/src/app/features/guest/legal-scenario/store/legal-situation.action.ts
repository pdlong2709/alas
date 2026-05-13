import { createAction, props } from '@ngrx/store';
import {
  LegalScenario,
  Category,
  ScenarioReference,
} from '../../../models/legal-scenario-guest.model';
import { FilterPrecedentRequest, PrecedentResponse } from '@features/models/precedent.model';
import { ScenarioReferenceResponse } from '@features/models/legal-reference.model';
import { PageInfo } from '@shared/models/api-response.model';

export interface FilterScenarioRequest {
  scenarioNumber: string | null;
  title: string | null;
  category: string | null;
  relatedLaw: string | null;
  page: number;
  size: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export const loadLegalScenarios = createAction(
  '[Legal Situation] Load',
  props<{ page?: number; size?: number }>(),
);

export const loadLegalScenariosSuccess = createAction(
  '[Legal Situation] Load Success',
  props<{ response: PageResponse<LegalScenario> }>(),
);

export const loadLegalScenariosFailure = createAction(
  '[Legal Situation] Load Failure',
  props<{ error: string }>(),
);

export const loadCategories = createAction('[Legal Situation] Load Categories');
export const loadCategoriesSuccess = createAction(
  '[Legal Situation] Load Categories Success',
  props<{ categories: Category[] }>(),
);
export const loadCategoriesFailure = createAction(
  '[Legal Situation] Load Categories Failure',
  props<{ error: string }>(),
);

export const loadReferences = createAction('[Legal Situation] Load References');
export const loadReferencesSuccess = createAction(
  '[Legal Situation] Load References Success',
  props<{ references: ScenarioReferenceResponse[] }>(),
);
export const loadReferencesFailure = createAction(
  '[Legal Situation] Load References Failure',
  props<{ error: string }>(),
);

export const filterScenarios = createAction(
  '[Legal Situation] Filter',
  props<{ filter: FilterScenarioRequest }>(),
);

export const filterScenariosSuccess = createAction(
  '[Legal Situation] Filter Success',
  props<{ response: PageResponse<LegalScenario> }>(),
);

export const filterScenariosFailure = createAction(
  '[Legal Situation] Filter Failure',
  props<{ error: string }>(),
);

export const loadMoreScenarios = createAction(
  '[Legal Situation] Load More',
  props<{ page: number; size: number }>(),
);

export const selectScenario = createAction(
  '[Legal Situation] Select',
  props<{ scenario: LegalScenario }>(),
);

export const clearFilters = createAction('[Legal Situation] Clear Filters');

export const setPage = createAction(
  '[Legal Situation] Set Page',
  props<{ page: number }>(),
);

export const setPageSize = createAction(
  '[Legal Situation] Set Page Size',
  props<{ size: number }>(),
);

// ==== Precedent Actions ====
export const getPrecedent = createAction(
  '[Legal Situation] Get Precedent'
);

export const getPrecedentSuccess = createAction(
  '[Legal Situation] Get Precedent Success',
  props<{ precedents: PrecedentResponse[] }>(),
);

export const getPrecedentFailure = createAction(
  '[Legal Situation] Get Precedent Failure',
  props<{ error: string }>(),
);

export const filterPrecedent = createAction(
  '[Legal Situation] Filter Precedent',
  props<{ filters: FilterPrecedentRequest }>()
);

export const filterPrecedentSuccess = createAction(
  '[Legal Situation] Filter Precedent Success',
  props<{ precedents: PrecedentResponse[], pageInfo: PageInfo | undefined }>()
);

export const filterPrecedentFailure = createAction(
  '[Legal Situation] Filter Precedent Failure',
  props<{ error: string }>()
);

export const getPrecedentDetail = createAction(
  '[Legal Situation] Get Precedent Detail',
  props<{ id: number }>()
);

export const getPrecedentDetailSuccess = createAction(
  '[Legal Situation] Get Precedent Detail Success',
  props<{ precedent: PrecedentResponse }>()
);

export const getPrecedentDetailFailure = createAction(
  '[Legal Situation] Get Precedent Detail Failure',
  props<{ error: string }>()
);

export const getScenarioDetail = createAction(
  '[Legal Situation] Get Scenario Detail',
  props<{ id: number }>()
);

export const getScenarioDetailSuccess = createAction(
  '[Legal Situation] Get Scenario Detail Success',
  props<{ scenario: LegalScenario }>()
);

export const getScenarioDetailFailure = createAction(
  '[Legal Situation] Get Scenario Detail Failure',
  props<{ error: string }>()
);

export const findAndActivePrecedent = createAction(
  '[Legal Situation] Find And Activate Precedent',
  props<{ caseId: number }>()
);

export const findAndActivePrecedentSuccess = createAction(
  '[Legal Situation] Find And Activate Precedent Success',
  props<{ precedent: PrecedentResponse; page: number }>()
);

export const findAndActivePrecedentFailure = createAction(
  '[Legal Situation] Find And Activate Precedent Failure',
  props<{ error: string }>()
);

export const findAndActiveScenario = createAction(
  '[Legal Situation] Find And Activate Scenario',
  props<{ caseId: number }>()
);

export const findAndActiveScenarioSuccess = createAction(
  '[Legal Situation] Find And Activate Scenario Success',
  props<{ scenario: LegalScenario; page: number }>()
);

export const findAndActiveScenarioFailure = createAction(
  '[Legal Situation] Find And Activate Scenario Failure',
  props<{ error: string }>()
);