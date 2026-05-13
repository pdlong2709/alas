import { createReducer, on } from "@ngrx/store";
import { TimeSeriesResponse } from "@features/models/admin-statistc.model";
import * as AdminHomeActions from "./admin-home.action";

export interface AdminHomeState {
    isLoading: boolean;
    processingTimeLoading: boolean;
    error: string | null;
    stats: any | null;
    processingTimeStatistics: TimeSeriesResponse[];
}

export const initialAdminHomeState: AdminHomeState = {
    isLoading: false,
    processingTimeLoading: false,
    error: null,
    stats: null,
    processingTimeStatistics: [],
};

export const adminHomeReducer = createReducer(
    initialAdminHomeState,

    // TODO: thay thế bằng case thực tế khi có API
    // Load Dashboard Stats
    on(AdminHomeActions.loadDashboardStats, (state) => ({
        ...state,
        isLoading: true,
        error: null
    })),
    on(AdminHomeActions.loadDashboardStatsSuccess, (state, { stats }) => ({
        ...state,
        isLoading: false,
        stats,
        error: null
    })),
    on(AdminHomeActions.loadDashboardStatsFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error
    })),

    // Get Processing Time Statistics
    on(AdminHomeActions.getProcessingTimeStatistics, (state) => ({
        ...state,
        processingTimeLoading: true,
        error: null,
    })),
    on(AdminHomeActions.getProcessingTimeStatisticsSuccess, (state, { statistics }) => ({
        ...state,
        processingTimeLoading: false,
        processingTimeStatistics: statistics,
        error: null,
    })),
    on(AdminHomeActions.getProcessingTimeStatisticsFailure, (state, { error }) => ({
        ...state,
        processingTimeLoading: false,
        processingTimeStatistics: [],
        error,
    })),
);
