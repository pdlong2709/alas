import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  catchError,
  exhaustMap,
  map,
  of,
  switchMap,
  tap,
  withLatestFrom,
  filter,
} from 'rxjs';
import * as ExpertReviewActions from './expert-review.action';
import { ExpertReviewService } from '../../service/expert-review.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';

@Injectable()
export class ExpertReviewEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private expertReviewService = inject(ExpertReviewService);
  private toastService = inject(ToastService);

  /**
   * Load reviews effect
   */
  loadReviews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.loadReviews),
      exhaustMap(({ userId, page = 0, size = 5 }) =>
        this.expertReviewService.getAllByExpert(userId, page, size).pipe(
          map(response => {
            if (response.status === 'SUCCESS' && response.data) {
              const { content, ...pageInfo } = response.data;
              return ExpertReviewActions.loadReviewsSuccess({
                reviews: content,
                pageInfo: {
                  totalElements: pageInfo.totalElements,
                  totalPages: pageInfo.totalPages,
                  size: pageInfo.size,
                  number: pageInfo.number,
                  first: pageInfo.first,
                  last: pageInfo.last,
                  numberOfElements: pageInfo.numberOfElements,
                  empty: pageInfo.empty
                }
              });
            }
            return ExpertReviewActions.loadReviewsFailure({
              error: response.message || 'Không thể tải danh sách đánh giá'
            });
          }),
          catchError(error => {
            console.error('Load reviews error:', error);
            return of(
              ExpertReviewActions.loadReviewsFailure({
                error: error.error?.message || 'Không thể tải danh sách đánh giá'
              })
            );
          })
        )
      )
    )
  );

  /**
   * Load statistics effect
   */
  loadStatistics$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.loadStatistics),
      exhaustMap(({ expertId }) =>
        this.expertReviewService.getStatistics(expertId).pipe(
          map(response => {
            if (response.status === 'SUCCESS' && response.data) {
              return ExpertReviewActions.loadStatisticsSuccess({
                statistics: response.data
              });
            }
            return ExpertReviewActions.loadStatisticsFailure({
              error: response.message || 'Không thể tải thống kê'
            });
          }),
          catchError(error => {
            console.error('Load statistics error:', error);
            return of(
              ExpertReviewActions.loadStatisticsFailure({
                error: error.error?.message || 'Không thể tải thống kê'
              })
            );
          })
        )
      )
    )
  );

  /**
   * Filter reviews effect
   */
  filterReviews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.filterReviews),
      exhaustMap(({ filter }) =>
        this.expertReviewService.filterReviews(filter).pipe(
          map(response => {
            if (response.status === 'SUCCESS' && response.data) {
              const { content, ...pageInfo } = response.data;
              return ExpertReviewActions.filterReviewsSuccess({
                reviews: content,
                pageInfo: {
                  totalElements: pageInfo.totalElements,
                  totalPages: pageInfo.totalPages,
                  size: pageInfo.size,
                  number: pageInfo.number,
                  first: pageInfo.first,
                  last: pageInfo.last,
                  numberOfElements: pageInfo.numberOfElements,
                  empty: pageInfo.empty
                }
              });
            }
            return ExpertReviewActions.filterReviewsFailure({
              error: response.message || 'Không thể lọc đánh giá'
            });
          }),
          catchError(error => {
            console.error('Filter reviews error:', error);
            return of(
              ExpertReviewActions.filterReviewsFailure({
                error: error.error?.message || 'Không thể lọc đánh giá'
              })
            );
          })
        )
      )
    )
  );

  /**
   * Load detail effect
   */
  loadDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.loadDetail),
      exhaustMap(({ userId, expertReviewId }) =>
        this.expertReviewService.getDetail(userId, expertReviewId).pipe(
          map(response => {
            if (response.status === 'SUCCESS' && response.data) {
              return ExpertReviewActions.loadDetailSuccess({
                detail: response.data
              });
            }
            return ExpertReviewActions.loadDetailFailure({
              error: response.message || 'Không thể tải chi tiết đánh giá'
            });
          }),
          catchError(error => {
            console.error('Load detail error:', error);
            return of(
              ExpertReviewActions.loadDetailFailure({
                error: error.error?.message || 'Không thể tải chi tiết đánh giá'
              })
            );
          })
        )
      )
    )
  );

  /**
   * Update review effect - với toast notifications
   */
  updateReview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.updateReview),
      exhaustMap(({ request }) => {
        console.log('Updating review with request:', request);
        return this.expertReviewService.updateReview(request).pipe(
          map(response => {
            if (response.status === 'SUCCESS' && response.data) {
              // Hiển thị toast thành công
              this.toastService.show(
                'Cập nhật đánh giá thành công',
                'success'
              );
              
              return ExpertReviewActions.updateReviewSuccess({
                review: response.data
              });
            }
            
            // Hiển thị toast lỗi từ response
            this.toastService.show(
              response.message || 'Không thể cập nhật đánh giá',
              'error'
            );
            
            return ExpertReviewActions.updateReviewFailure({
              error: response.message || 'Không thể cập nhật đánh giá'
            });
          }),
          catchError(error => {
            console.error('Update review error:', error);
            
            // Hiển thị toast lỗi
            const errorMessage = error.error?.message || 'Không thể cập nhật đánh giá';
            this.toastService.show(errorMessage, 'error');
            
            return of(
              ExpertReviewActions.updateReviewFailure({
                error: errorMessage
              })
            );
          })
        );
      })
    )
  );

  /**
   * After update success, reload statistics and current list
   */
  afterUpdateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.updateReviewSuccess),
      withLatestFrom(this.store.select(selectAuthUser)),
      filter(([_, user]) => !!user),
      exhaustMap(([action, user]) => {
        const actions = [];
        
        // Load statistics
        actions.push(
          ExpertReviewActions.loadStatistics({ expertId: user!.id })
        );
        
        // Reload current list based on filter state
        // Bạn có thể dispatch filterReviews hoặc loadReviews tùy theo state hiện tại
        // Ở đây tạm thời dispatch loadStatistics, component sẽ tự reload list
        
        return actions;
      })
    )
  );

  /**
   * Load statistics after loading reviews success
   */
  loadStatsAfterReviews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ExpertReviewActions.loadReviewsSuccess),
      withLatestFrom(this.store.select(selectAuthUser)),
      filter(([_, user]) => !!user),
      map(([_, user]) => 
        ExpertReviewActions.loadStatistics({ expertId: user!.id })
      )
    )
  );

  /**
   * Handle filter failure - hiển thị toast
   */
  filterReviewsFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ExpertReviewActions.filterReviewsFailure),
        tap(({ error }) => {
          this.toastService.show(error, 'error');
        })
      ),
    { dispatch: false }
  );

  /**
   * Handle load reviews failure - hiển thị toast
   */
  loadReviewsFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ExpertReviewActions.loadReviewsFailure),
        tap(({ error }) => {
          this.toastService.show(error, 'error');
        })
      ),
    { dispatch: false }
  );

  /**
   * Handle load statistics failure - hiển thị toast
   */
  loadStatisticsFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ExpertReviewActions.loadStatisticsFailure),
        tap(({ error }) => {
          this.toastService.show(error, 'error');
        })
      ),
    { dispatch: false }
  );

  /**
   * Handle load detail failure - hiển thị toast
   */
  loadDetailFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ExpertReviewActions.loadDetailFailure),
        tap(({ error }) => {
          this.toastService.show(error, 'error');
        })
      ),
    { dispatch: false }
  );

  /**
   * Optional: Show success message on update success
   * (Đã có trong updateReview$ effect, nhưng có thể thêm tap riêng nếu muốn)
   */
  // updateReviewSuccess$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(ExpertReviewActions.updateReviewSuccess),
  //       tap(() => {
  //         // this.toastService.show('Cập nhật đánh giá thành công', 'success');
  //       })
  //     ),
  //   { dispatch: false }
  // );
}