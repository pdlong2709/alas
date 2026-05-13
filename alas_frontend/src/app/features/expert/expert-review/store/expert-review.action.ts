import { createAction, props } from '@ngrx/store';
import { 
  ExpertReview, 
  ExpertReviewDetail,
  ExpertReviewStatistics,
  FilterRequest,
  UpdateExpertReviewRequest
} from '../../../models/expert-review.model';
import { PageInfo } from '@shared/models/api-response.model';

// ==================== LOAD REVIEWS ====================
export const loadReviews = createAction(
  '[Expert Review] Load Reviews',
  props<{ userId: number; page?: number; size?: number }>()
);

export const loadReviewsSuccess = createAction(
  '[Expert Review] Load Reviews Success',
  props<{ reviews: ExpertReview[]; pageInfo: PageInfo }>()
);

export const loadReviewsFailure = createAction(
  '[Expert Review] Load Reviews Failure',
  props<{ error: string }>()
);

// ==================== LOAD STATISTICS ====================
export const loadStatistics = createAction(
  '[Expert Review] Load Statistics',
  props<{ expertId: number }>()
);

export const loadStatisticsSuccess = createAction(
  '[Expert Review] Load Statistics Success',
  props<{ statistics: ExpertReviewStatistics }>()
);

export const loadStatisticsFailure = createAction(
  '[Expert Review] Load Statistics Failure',
  props<{ error: string }>()
);

// ==================== FILTER REVIEWS ====================
export const filterReviews = createAction(
  '[Expert Review] Filter Reviews',
  props<{ filter: FilterRequest }>()
);

export const filterReviewsSuccess = createAction(
  '[Expert Review] Filter Reviews Success',
  props<{ reviews: ExpertReview[]; pageInfo: PageInfo }>()
);

export const filterReviewsFailure = createAction(
  '[Expert Review] Filter Reviews Failure',
  props<{ error: string }>()
);

// ==================== LOAD DETAIL ====================
export const loadDetail = createAction(
  '[Expert Review] Load Detail',
  props<{ userId: number; expertReviewId: number }>()
);

export const loadDetailSuccess = createAction(
  '[Expert Review] Load Detail Success',
  props<{ detail: ExpertReviewDetail }>()
);

export const loadDetailFailure = createAction(
  '[Expert Review] Load Detail Failure',
  props<{ error: string }>()
);

export const clearDetail = createAction(
  '[Expert Review] Clear Detail'
);

// ==================== UPDATE REVIEW ====================
export const updateReview = createAction(
  '[Expert Review] Update Review',
  props<{ request: UpdateExpertReviewRequest }>()
);

export const updateReviewSuccess = createAction(
  '[Expert Review] Update Review Success',
  props<{ review: ExpertReviewDetail }>()
);

export const updateReviewFailure = createAction(
  '[Expert Review] Update Review Failure',
  props<{ error: string }>()
);

// ==================== UI ACTIONS ====================
export const setPage = createAction(
  '[Expert Review] Set Page',
  props<{ page: number }>()
);

export const setPageSize = createAction(
  '[Expert Review] Set Page Size',
  props<{ size: number }>()
);

export const clearFilters = createAction(
  '[Expert Review] Clear Filters'
);

export const resetState = createAction(
  '[Expert Review] Reset State'
);