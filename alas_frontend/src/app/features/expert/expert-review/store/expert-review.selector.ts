import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ExpertReviewState } from './expert-review.reducer';

export const selectExpertReviewState = createFeatureSelector<ExpertReviewState>('expertReview');

// ==================== BASE SELECTORS ====================
export const selectReviews = createSelector(
  selectExpertReviewState,
  state => state.reviews
);

export const selectDetail = createSelector(
  selectExpertReviewState,
  state => state.detail
);

export const selectStatistics = createSelector(
  selectExpertReviewState,
  state => state.statistics
);

export const selectPageInfo = createSelector(
  selectExpertReviewState,
  state => state.pageInfo
);

export const selectCurrentFilter = createSelector(
  selectExpertReviewState,
  state => state.currentFilter
);

export const selectCurrentPage = createSelector(
  selectExpertReviewState,
  state => state.currentPage
);

export const selectPageSize = createSelector(
  selectExpertReviewState,
  state => state.pageSize
);

// ==================== LOADING STATES ====================
export const selectLoading = createSelector(
  selectExpertReviewState,
  state => state.loading
);

export const selectLoadingDetail = createSelector(
  selectExpertReviewState,
  state => state.loadingDetail
);

export const selectLoadingStatistics = createSelector(
  selectExpertReviewState,
  state => state.loadingStatistics
);

export const selectUpdating = createSelector(
  selectExpertReviewState,
  state => state.updating
);

// ==================== ERROR STATES ====================
export const selectError = createSelector(
  selectExpertReviewState,
  state => state.error
);

export const selectDetailError = createSelector(
  selectExpertReviewState,
  state => state.detailError
);

export const selectStatisticsError = createSelector(
  selectExpertReviewState,
  state => state.statisticsError
);

export const selectUpdateError = createSelector(
  selectExpertReviewState,
  state => state.updateError
);

// ==================== SUCCESS STATES ====================
export const selectUpdateSuccess = createSelector(
  selectExpertReviewState,
  state => state.updateSuccess
);

// ==================== PAGINATION SELECTORS ====================
export const selectTotalPages = createSelector(
  selectPageInfo,
  pageInfo => pageInfo?.totalPages || 0
);

export const selectTotalElements = createSelector(
  selectPageInfo,
  pageInfo => pageInfo?.totalElements || 0
);

export const selectHasNextPage = createSelector(
  selectPageInfo,
  pageInfo => !pageInfo?.last
);

export const selectHasPreviousPage = createSelector(
  selectPageInfo,
  pageInfo => !pageInfo?.first
);

// ==================== STATISTICS SELECTORS ====================
export const selectTotalReviews = createSelector(
  selectStatistics,
  stats => stats?.totalReviews || 0
);

export const selectPendingCount = createSelector(
  selectStatistics,
  stats => stats?.pendingCount || 0
);

export const selectReviewedCount = createSelector(
  selectStatistics,
  stats => stats?.reviewedCount || 0
);