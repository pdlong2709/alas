import { createAction, props } from "@ngrx/store";
import { ProcessingTimeStatisticsRequest, TimeSeriesResponse } from "@features/models/admin-statistc.model";

// TODO: thay thế bằng action thực tế khi có API
// ============ Load Dashboard Stats ============
export const loadDashboardStats = createAction(
    '[Admin Home] Load Dashboard Stats'
);

export const loadDashboardStatsSuccess = createAction(
    '[Admin Home] Load Dashboard Stats Success',
    props<{ stats: any }>()
);

export const loadDashboardStatsFailure = createAction(
    '[Admin Home] Load Dashboard Stats Failure',
    props<{ error: string }>()
);

// ============ Get Processing Time Statistics ============
export const getProcessingTimeStatistics = createAction(
    '[Admin Home] Get Processing Time Statistics',
    props<{ payload: ProcessingTimeStatisticsRequest }>()
);

export const getProcessingTimeStatisticsSuccess = createAction(
    '[Admin Home] Get Processing Time Statistics Success',
    props<{ statistics: TimeSeriesResponse[] }>()
);

export const getProcessingTimeStatisticsFailure = createAction(
    '[Admin Home] Get Processing Time Statistics Failure',
    props<{ error: string }>()
);
