import { createFeatureSelector, createSelector } from "@ngrx/store";
import { LegalScenarioManagementState } from "./legal-scenario-management.reducer";

export const selectLegalScenarioMgmtState = createFeatureSelector<LegalScenarioManagementState>('legalScenarioMgmt');

export const selectFilteredScenarios = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.scenarios
);

export const selectScenarioLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.scenarioLoading
);

export const selectRejectLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.rejectLoading
);

export const selectApproveLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.approveLoading
);

export const selectScenarioError = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.error
);

export const selectScenarioPageInfo = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.pageInfo
);

export const selectScenarioCountByStatus = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.scenarioCountByStatus
);

export const selectCountStatusLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.countStatusLoading
);

// ========== Precedent ==========
export const selectPrecedents = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.precedents
);

export const selectPrecedentLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.precedentLoading
);

export const selectPublishPrecedentLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.publishPrecedentLoading
);

export const selectUnPublishPrecedentLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.unPublishPrecedentLoading
);

export const selectDeletePrecedentLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.deletePrecedentLoading
);

export const selectPrecedentStatistics = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.precedentStatistics
);

export const selectPrecedentStatisticLoading = createSelector(
    selectLegalScenarioMgmtState,
    (state) => state.precedentStatisticLoading
);