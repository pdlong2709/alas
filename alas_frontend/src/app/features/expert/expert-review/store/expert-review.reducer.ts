import { createReducer, on } from '@ngrx/store';
import {
  ExpertReview,
  ExpertReviewDetail,
  ExpertReviewStatistics,
} from '../../../models/expert-review.model';
import { PageInfo } from '@shared/models/api-response.model';
import * as ExpertReviewActions from './expert-review.action';

export interface ExpertReviewState {
  // Danh sách reviews
  reviews: ExpertReview[];
  pageInfo: PageInfo | null;

  // Chi tiết review
  detail: ExpertReviewDetail | null;

  // Thống kê
  statistics: ExpertReviewStatistics | null;

  // Filter state
  currentFilter: {
    status?: string;
    fromDate?: string;
    toDate?: string;
  } | null;

  // Pagination
  currentPage: number;
  pageSize: number;

  // Loading states
  loading: boolean;
  loadingDetail: boolean;
  loadingStatistics: boolean;
  updating: boolean;

  // Error states
  error: string | null;
  detailError: string | null;
  statisticsError: string | null;
  updateError: string | null;

  // Success states
  updateSuccess: boolean;
}

export const initialState: ExpertReviewState = {
  reviews: [],
  pageInfo: null,
  detail: null,
  statistics: null,
  currentFilter: null,
  currentPage: 0,
  pageSize: 5,
  loading: false,
  loadingDetail: false,
  loadingStatistics: false,
  updating: false,
  error: null,
  detailError: null,
  statisticsError: null,
  updateError: null,
  updateSuccess: false,
};

export const expertReviewReducer = createReducer(
  initialState,

  // ==================== LOAD REVIEWS ====================
  on(ExpertReviewActions.loadReviews, (state, { page = 0, size = 5 }) => ({
    ...state,
    loading: true,
    error: null,
    currentPage: page,
    pageSize: size,
  })),

  on(
    ExpertReviewActions.loadReviewsSuccess,
    (state, { reviews, pageInfo }) => ({
      ...state,
      reviews,
      pageInfo,
      loading: false,
    }),
  ),

  on(ExpertReviewActions.loadReviewsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ==================== LOAD STATISTICS ====================
  on(ExpertReviewActions.loadStatistics, (state) => ({
    ...state,
    loadingStatistics: true,
    statisticsError: null,
  })),

  on(ExpertReviewActions.loadStatisticsSuccess, (state, { statistics }) => ({
    ...state,
    statistics,
    loadingStatistics: false,
  })),

  on(ExpertReviewActions.loadStatisticsFailure, (state, { error }) => ({
    ...state,
    loadingStatistics: false,
    statisticsError: error,
  })),

  // ==================== FILTER REVIEWS ====================
  on(ExpertReviewActions.filterReviews, (state, { filter }) => ({
    ...state,
    loading: true,
    error: null,
    currentFilter: {
      status: filter.status,
      fromDate: filter.fromDate,
      toDate: filter.toDate,
    },
    currentPage: filter.page,
    pageSize: filter.size,
  })),

  on(
    ExpertReviewActions.filterReviewsSuccess,
    (state, { reviews, pageInfo }) => ({
      ...state,
      reviews,
      pageInfo,
      loading: false,
    }),
  ),

  on(ExpertReviewActions.filterReviewsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ==================== LOAD DETAIL ====================
  on(ExpertReviewActions.loadDetail, (state) => ({
    ...state,
    loadingDetail: true,
    detailError: null,
    detail: null,
  })),

  on(ExpertReviewActions.loadDetailSuccess, (state, { detail }) => ({
    ...state,
    detail,
    loadingDetail: false,
  })),

  on(ExpertReviewActions.loadDetailFailure, (state, { error }) => ({
    ...state,
    loadingDetail: false,
    detailError: error,
  })),

  on(ExpertReviewActions.clearDetail, (state) => ({
    ...state,
    detail: null,
    detailError: null,
  })),

  // ==================== UPDATE REVIEW ====================
  on(ExpertReviewActions.updateReview, (state) => ({
    ...state,
    updating: true,
    updateError: null,
    updateSuccess: false,
  })),

  on(ExpertReviewActions.updateReviewSuccess, (state, { review }) => ({
    ...state,
    updating: false,
    updateSuccess: true,
    detail: review,
    reviews: state.reviews.map((r) =>
      r.id === review.id ? { ...r, ...review } : r
    ),
  })),

  on(ExpertReviewActions.updateReviewFailure, (state, { error }) => ({
    ...state,
    updating: false,
    updateSuccess: false,
    updateError: error,
  })),

  // ==================== UI ACTIONS ====================
  on(ExpertReviewActions.setPage, (state, { page }) => ({
    ...state,
    currentPage: page,
  })),

  on(ExpertReviewActions.setPageSize, (state, { size }) => ({
    ...state,
    pageSize: size,
  })),

  on(ExpertReviewActions.clearFilters, (state) => ({
    ...state,
    currentFilter: null,
    currentPage: 0,
  })),

  on(ExpertReviewActions.resetState, () => initialState),
);