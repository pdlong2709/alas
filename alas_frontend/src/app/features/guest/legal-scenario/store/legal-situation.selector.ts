import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LegalSituationState } from './legal-situation.reducer';

export const selectLegalSituationState =
  createFeatureSelector<LegalSituationState>('legalSituation');

export const selectAllScenarios = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.scenarios,
);

export const selectFilteredScenarios = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.filteredScenarios,
);

export const selectSelectedScenario = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.selectedScenario,
);

export const selectCategories = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.categories,
);

export const selectReferences = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.references,
);

// Pagination selectors
export const selectCurrentPage = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.currentPage,
);

export const selectPageSize = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.pageSize,
);

export const selectTotalElements = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.totalElements,
);

export const selectTotalPages = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.totalPages,
);

export const selectHasMore = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.hasMore,
);

// Filter selectors
export const selectCurrentFilter = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.currentFilter,
);

// Loading states
export const selectLoading = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.loading,
);

export const selectError = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.error,
);

export const selectCategoriesLoading = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.categoriesLoading,
);

export const selectCategoriesError = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.categoriesError,
);

export const selectReferencesLoading = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.referencesLoading,
);

export const selectReferencesError = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.referencesError,
);

export const selectFilterLoading = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.filterLoading,
);

export const selectFilterError = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.filterError,
);

// Precedent selectors
export const selectPrecedent = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.precedents,
);
export const selectPrecedentLoading = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.precedentLoading,
);
export const selectPrecedentError = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.precedentError,
);

export const selectPrecedentTotalElements = createSelector(
  selectPrecedent,
  (precedents) => precedents.length,
);

export const selectPrecedentTotalPages = createSelector(
  selectPrecedentTotalElements,
  (total) => (total > 0 ? 1 : 0),
);

export const selectPrecedentPageInfo = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.precedentPageInfo,
);

// Options selectors
export const selectCategoryOptions = createSelector(
  selectCategories,
  (categories) => [
    { value: '', label: 'Tất cả lĩnh vực' },
    ...categories.map((cat) => ({ value: cat.code, label: cat.name })),
  ],
);

export const selectReferenceOptions = createSelector(
  selectReferences,
  (references) => [
    { value: '', label: 'Tất cả điều luật' },
    ...references.map((ref) => ({
      value: ref.displayText,
      label: ref.displayText,
    })),
  ],
);

export const selectPrecedentDetail = createSelector(
  selectLegalSituationState,
  (state: LegalSituationState) => state.selectedPrecedent
);

export const selectActivatedPrecedentId = createSelector(
  selectLegalSituationState,
  (state) => state.activatedPrecedentId
);

export const selectActivatedScenarioId = createSelector(
  selectLegalSituationState,
  (state) => state.activatedScenarioId
);