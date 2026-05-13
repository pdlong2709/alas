import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AdminHomeState } from "./admin-home.reducer";

export const selectAdminHomeState = createFeatureSelector<AdminHomeState>('adminHome');

export const selectAdminHomeLoading = createSelector(
    selectAdminHomeState,
    (state: AdminHomeState) => state.isLoading
);

export const selectAdminHomeError = createSelector(
    selectAdminHomeState,
    (state: AdminHomeState) => state.error
);

export const selectDashboardStats = createSelector(
    selectAdminHomeState,
    (state: AdminHomeState) => state.stats
);

export const selectProcessingTimeStatistics = createSelector(
    selectAdminHomeState,
    (state: AdminHomeState) => state.processingTimeStatistics
);

export const selectProcessingTimeLoading = createSelector(
    selectAdminHomeState,
    (state: AdminHomeState) => state.processingTimeLoading
);
