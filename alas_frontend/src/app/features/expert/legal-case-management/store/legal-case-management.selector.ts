import { createFeatureSelector, createSelector } from "@ngrx/store";
import { legalCaseMngState } from "./legal-case-management.reducer";

export const selectLegalCaseMngState = createFeatureSelector<legalCaseMngState>('legalCaseMng');

export const selectScenariosLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.scenariosLoading
);

export const selectFilterLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.filterLoading
);

export const selectDeleteLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.deleteLoading
);

export const selectSubmitLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.submitLoading
);

export const selectIsLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.scenariosLoading || state.filterLoading || state.referenceLoading
);

export const selectCreateLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.createLoading
);

export const selectError = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.error
);

export const selectLegalScenarios = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.legalScenarios
);

export const selectLegalCategories = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.LegalCategories
);

export const selectPageInfo = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.pageInfo
);

export const selectScenarioStatusCounts = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.scenarioStatusCounts
);

export const selectReferenceLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.referenceLoading
);

export const selectCreatedScenario = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.createdScenario
);

export const selectDetailScenario = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.detailScenario
);

export const selectDetailLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.detailLoading
);

export const selectEditLoading = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.editLoading
);

export const selectEditedScenario = createSelector(
    selectLegalCaseMngState,
    (state: legalCaseMngState) => state.editedScenario
);
