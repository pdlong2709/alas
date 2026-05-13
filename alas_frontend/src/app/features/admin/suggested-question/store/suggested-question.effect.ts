import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, mergeMap, of, tap } from 'rxjs';
import { SuggestedQuestionService } from '@features/user/services/suggested-question.service';
import { SuggestedQuestionManagementService } from '../../services/suggested-question-management.service';
import * as SuggestedQuestionActions from './suggested-question';
import {
    SuggestedQuestionCategoryResponse,
    SuggestedQuestionResponse,
} from '@features/models/suggested-question.model';
import { Page } from '@shared/models/api-response.model';
import { ToastService } from '@shared/components/toast/toast.service';

@Injectable()
export class SuggestedQuestionEffects {
    private actions$ = inject(Actions);
    private suggestedQuestionService = inject(SuggestedQuestionService);
    private suggestedQuestionManagementService = inject(SuggestedQuestionManagementService);
    private toastService = inject(ToastService);

    loadCategories$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.loadCategories),
            exhaustMap(() =>
                this.suggestedQuestionService.getAllCategories().pipe(
                    map((response) => {
                        const categories = this.normalizeList<SuggestedQuestionCategoryResponse>(response?.data);
                        return SuggestedQuestionActions.loadCategoriesSuccess({ categories });
                    }),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.loadCategoriesFailure({
                                error: this.getErrorMessage(error, 'Không thể tải danh mục câu hỏi'),
                            })
                        )
                    )
                )
            )
        )
    );

    loadQuestions$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.loadQuestions),
            exhaustMap(({ categoryId }) =>
                this.suggestedQuestionService.getAllQuestionsByCategoryId({
                    categoryId: categoryId ?? undefined,
                }).pipe(
                    map((response) => {
                        const questions = this.normalizeList<SuggestedQuestionResponse>(response?.data);
                        return SuggestedQuestionActions.loadQuestionsSuccess({ questions });
                    }),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.loadQuestionsFailure({
                                error: this.getErrorMessage(error, 'Không thể tải câu hỏi gợi ý'),
                            })
                        )
                    )
                )
            )
        )
    );

    createCategory$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.createCategory),
            exhaustMap(({ payload }) =>
                this.suggestedQuestionManagementService.createCategory(payload).pipe(
                    mergeMap((response) => {
                        const category: SuggestedQuestionCategoryResponse = response?.data as SuggestedQuestionCategoryResponse;
                        return [
                            SuggestedQuestionActions.createCategorySuccess({ category }),
                            SuggestedQuestionActions.loadCategories(),
                        ];
                    }),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.createCategoryFailure({
                                error: this.getErrorMessage(error, 'Không thể tạo danh mục câu hỏi'),
                            })
                        )
                    )
                )
            )
        )
    );

    updateCategory$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.updateCategory),
            exhaustMap(({ payload }) =>
                this.suggestedQuestionManagementService.updateCategory(payload).pipe(
                    mergeMap((response) => {
                        const category: SuggestedQuestionCategoryResponse = response?.data as SuggestedQuestionCategoryResponse;
                        return [
                            SuggestedQuestionActions.updateCategorySuccess({ category }),
                            SuggestedQuestionActions.loadCategories(),
                        ];
                    }),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.updateCategoryFailure({
                                error: this.getErrorMessage(error, 'Không thể cập nhật danh mục câu hỏi'),
                            })
                        )
                    )
                )
            )
        )
    );

    deleteCategory$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.deleteCategory),
            exhaustMap(({ payload }) =>
                this.suggestedQuestionManagementService.deleteCategory(payload).pipe(
                    mergeMap(() => [
                        SuggestedQuestionActions.deleteCategorySuccess({ id: payload.id }),
                        SuggestedQuestionActions.loadCategories(),
                    ]),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.deleteCategoryFailure({
                                error: this.getErrorMessage(error, 'Không thể xóa danh mục câu hỏi'),
                            })
                        )
                    )
                )
            )
        )
    );

    createQuestion$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.createQuestion),
            exhaustMap(({ payload }) =>
                this.suggestedQuestionManagementService.createQuestion(payload).pipe(
                    mergeMap((response) => {
                        const question: SuggestedQuestionResponse = response?.data as SuggestedQuestionResponse;
                        return [
                            SuggestedQuestionActions.createQuestionSuccess({ question }),
                            SuggestedQuestionActions.loadQuestions({ categoryId: payload.categoryId }),
                        ];
                    }),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.createQuestionFailure({
                                error: this.getErrorMessage(error, 'Không thể tạo câu hỏi gợi ý'),
                            })
                        )
                    )
                )
            )
        )
    );

    updateQuestion$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.updateQuestion),
            exhaustMap(({ payload }) =>
                this.suggestedQuestionManagementService.updateQuestion(payload).pipe(
                    mergeMap((response) => {
                        const question: SuggestedQuestionResponse = response?.data as SuggestedQuestionResponse;
                        return [
                            SuggestedQuestionActions.updateQuestionSuccess({ question }),
                            SuggestedQuestionActions.loadQuestions({ categoryId: payload.categoryId }),
                        ];
                    }),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.updateQuestionFailure({
                                error: this.getErrorMessage(error, 'Không thể cập nhật câu hỏi gợi ý'),
                            })
                        )
                    )
                )
            )
        )
    );

    deleteQuestion$ = createEffect(() =>
        this.actions$.pipe(
            ofType(SuggestedQuestionActions.deleteQuestion),
            exhaustMap(({ payload, categoryId }) =>
                this.suggestedQuestionManagementService.deleteQuestion(payload).pipe(
                    mergeMap(() => [
                        SuggestedQuestionActions.deleteQuestionSuccess({ id: payload.id }),
                        ...(typeof categoryId === 'number'
                            ? [SuggestedQuestionActions.loadQuestions({ categoryId })]
                            : []),
                    ]),
                    catchError((error) =>
                        of(
                            SuggestedQuestionActions.deleteQuestionFailure({
                                error: this.getErrorMessage(error, 'Không thể xóa câu hỏi gợi ý'),
                            })
                        )
                    )
                )
            )
        )
    );

    mutationSuccessToast$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(
                    SuggestedQuestionActions.createCategorySuccess,
                    SuggestedQuestionActions.updateCategorySuccess,
                    SuggestedQuestionActions.deleteCategorySuccess,
                    SuggestedQuestionActions.createQuestionSuccess,
                    SuggestedQuestionActions.updateQuestionSuccess,
                    SuggestedQuestionActions.deleteQuestionSuccess
                ),
                tap((action) => {
                    const successMap: Record<string, string> = {
                        '[Suggested Question] Create Category Success': 'Tạo danh mục thành công',
                        '[Suggested Question] Update Category Success': 'Cập nhật danh mục thành công',
                        '[Suggested Question] Delete Category Success': 'Xóa danh mục thành công',
                        '[Suggested Question] Create Question Success': 'Tạo câu hỏi thành công',
                        '[Suggested Question] Update Question Success': 'Cập nhật câu hỏi thành công',
                        '[Suggested Question] Delete Question Success': 'Xóa câu hỏi thành công',
                    };
                    this.toastService.success(successMap[action.type] || 'Thao tác thành công');
                })
            ),
        { dispatch: false }
    );

    failureToast$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(
                    SuggestedQuestionActions.loadCategoriesFailure,
                    SuggestedQuestionActions.loadQuestionsFailure,
                    SuggestedQuestionActions.createCategoryFailure,
                    SuggestedQuestionActions.updateCategoryFailure,
                    SuggestedQuestionActions.deleteCategoryFailure,
                    SuggestedQuestionActions.createQuestionFailure,
                    SuggestedQuestionActions.updateQuestionFailure,
                    SuggestedQuestionActions.deleteQuestionFailure
                ),
                tap(({ error }) => {
                    this.toastService.error(error || 'Có lỗi xảy ra');
                })
            ),
        { dispatch: false }
    );

    private normalizeList<T>(data: T[] | Page<T> | null | undefined): T[] {
        if (!data) {
            return [];
        }
        if (Array.isArray(data)) {
            return data;
        }
        return data.content ?? [];
    }

    private getErrorMessage(error: any, fallback: string): string {
        return error?.error?.message || fallback;
    }
}
