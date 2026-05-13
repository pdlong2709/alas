import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LegalScenarioState } from './legal-scenario.reducer';

export const selectLegalScenarioState =
  createFeatureSelector<LegalScenarioState>('legalScenario');

export const selectAllScenarios = createSelector(
  selectLegalScenarioState,
  (state) => state.scenarios
);

export const selectSelectedScenario = createSelector(
  selectLegalScenarioState,
  (state) => state.selectedScenario
);

export const selectScenariosLoading = createSelector(
  selectLegalScenarioState,
  (state) => state.isLoading
);

export const selectScenariosError = createSelector(
  selectLegalScenarioState,
  (state) => state.errorMessage
);

export const selectScenariosPage = createSelector(
  selectLegalScenarioState,
  (state) => state.page
);

export const selectScenariosCount = createSelector(
  selectAllScenarios,
  (scenarios) => scenarios.length
);

export const selectLegalCategories = createSelector(
  selectLegalScenarioState,
  (state) => state.LegalCategories
);

