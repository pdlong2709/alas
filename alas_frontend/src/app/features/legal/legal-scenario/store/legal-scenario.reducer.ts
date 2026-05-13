import { createReducer, on } from '@ngrx/store';
import { LegalCategoryResponse, LegalScenario } from '../../../models/legal-scenario.model';
import { Page, PageInfo } from '@shared/models/api-response.model';
import * as LegalScenarioActions from './legal-scenario.action';

export interface LegalScenarioState {
  scenarios: LegalScenario[];
  LegalCategories: LegalCategoryResponse[] | null,
  page: Page<LegalScenario> | null;
  selectedScenario: LegalScenario | null;
  errorMessage: string | null;
  isLoading: boolean;
}


export const initialState: LegalScenarioState = {
  scenarios: [],
  LegalCategories: [],
  page: null,
  selectedScenario: null,
  errorMessage: null,
  isLoading: false,
};

export const legalScenarioReducer = createReducer(
  initialState,

  // ===== Load list =====
  on(LegalScenarioActions.loadLegalScenarios, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),

  on(LegalScenarioActions.loadLegalScenariosSuccess, (state, { page }) => ({
    ...state,
    scenarios: page?.content ?? [],
    page: page ?? null,
    isLoading: false,
  })),

  on(LegalScenarioActions.loadLegalScenariosFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    scenarios: [],
    errorMessage: error,
  })),

  // ===== Filter =====
  on(LegalScenarioActions.filterScenarios, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),

  on(LegalScenarioActions.filterScenariosSuccess, (state, { payload }) => ({
    ...state,
    scenarios: payload?.content ?? [],
    page: payload ?? null,
    isLoading: false,
  })),

  on(LegalScenarioActions.filterScenariosFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    scenarios: [],
    errorMessage: error,
  })),

  // ===== Detail =====
  on(LegalScenarioActions.loadLegalScenarioById, (state) => ({
    ...state,
    selectedScenario: null, // reset tránh hiển thị data cũ
    isLoading: true,
    errorMessage: null,
  })),

  on(LegalScenarioActions.loadLegalScenarioByIdSuccess, (state, { scenario }) => ({
    ...state,
    selectedScenario: scenario,
    isLoading: false,
  })),

  on(LegalScenarioActions.loadLegalScenarioByIdFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    errorMessage: error,
  }))
  // ===== Get all categories =====
  , on(LegalScenarioActions.getAllCategories, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),
  on(LegalScenarioActions.getAllCategoriesSuccess, (state, { categories }) => ({
    ...state,
    LegalCategories: categories,
    isLoading: false,
  })),
  on(LegalScenarioActions.getAllCategoriesFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    errorMessage: error,
  }))
);
