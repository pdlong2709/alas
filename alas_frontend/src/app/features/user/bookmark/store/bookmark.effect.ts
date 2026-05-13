import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, exhaustMap, map, mergeMap, of, tap } from "rxjs";
import * as BookmarkActions from "./bookmark.action";
import { BookmarkService } from "@features/user/services/bookmark.service";
import { ToastService } from "@shared/components/toast/toast.service";
import { PageInfo } from "@shared/models/api-response.model";

@Injectable()
export class BookmarkEffects {
	private actions$ = inject(Actions);
	private bookmarkService = inject(BookmarkService);
	private toastService = inject(ToastService);

	createBookmark$ = createEffect(() =>
		this.actions$.pipe(
			ofType(BookmarkActions.createBookmark),
			exhaustMap((action) =>
				this.bookmarkService.createBookmark(action.payload).pipe(
					map((response) =>
						BookmarkActions.createBookmarkSuccess({
							bookmark: response.data || null,
							message: response.message || "Lưu bookmark thành công",
						})
					),
					catchError((error) => {
						const errorResponse = error.error;
						return of(
							BookmarkActions.createBookmarkFailure({
								error:
									errorResponse?.message ||
									"Tạo bookmark thất bại",
							})
						);
					})
				)
			)
		)
	);

	getAllBookmarksByUserIdAndType$ = createEffect(() =>
		this.actions$.pipe(
			ofType(BookmarkActions.getAllBookmarksByUserIdAndType),
			exhaustMap((action) =>
				this.bookmarkService
					.getAllBookmarksByUserIdAndType(action.payload)
					.pipe(
						map((response) => {
							const responseData = response.data;
							const pageInfo: PageInfo = {
								totalElements: responseData?.totalElements || 0,
								totalPages: responseData?.totalPages || 0,
								size: responseData?.size || 0,
								number: responseData?.number || 0,
								first: responseData?.first || false,
								last: responseData?.last || false,
								numberOfElements:
									responseData?.numberOfElements || 0,
								empty: responseData?.empty || false,
							};

							return BookmarkActions.getAllBookmarksByUserIdAndTypeSuccess(
								{
									bookmarks: responseData?.content || null,
									pageInfo,
								}
							);
						}),
						catchError((error) => {
							if (error?.status === 404) {
								const emptyPageInfo: PageInfo = {
									totalElements: 0,
									totalPages: 0,
									size: action.payload.size,
									number: action.payload.page,
									first: true,
									last: true,
									numberOfElements: 0,
									empty: true,
								};

								return of(
									BookmarkActions.getAllBookmarksByUserIdAndTypeSuccess({
										bookmarks: [],
										pageInfo: emptyPageInfo,
									})
								);
							}

							const errorResponse = error.error;
							return of(
								BookmarkActions.getAllBookmarksByUserIdAndTypeFailure(
									{
										error:
											errorResponse?.message ||
											"Lấy danh sách bookmark thất bại",
									}
								)
							);
						})
					)
			)
		)
	);

	countBookmarksByUserIdAndType$ = createEffect(() =>
		this.actions$.pipe(
			ofType(BookmarkActions.countBookmarksByUserIdAndType),
			mergeMap((action) =>
				this.bookmarkService
					.countBookmarksByUserIdAndType(action.payload)
					.pipe(
						map((response) =>
							BookmarkActions.countBookmarksByUserIdAndTypeSuccess({
								result: {
									bookmarkType: action.payload.bookmarkType,
									quantity: response.data?.quantity || 0,
								},
							})
						),
						catchError((error) => {
							if (error?.status === 404) {
								return of(
									BookmarkActions.countBookmarksByUserIdAndTypeSuccess({
										result: {
											bookmarkType: action.payload.bookmarkType,
											quantity: 0,
										},
									})
								);
							}

							const errorResponse = error.error;
							return of(
								BookmarkActions.countBookmarksByUserIdAndTypeFailure({
									error:
										errorResponse?.message ||
										"Lấy số lượng bookmark thất bại",
								})
							);
						})
					)
			)
		)
	);

	deleteBookmark$ = createEffect(() =>
		this.actions$.pipe(
			ofType(BookmarkActions.deleteBookmark),
			exhaustMap((action) =>
				this.bookmarkService.deleteBookmark(action.payload).pipe(
					map((response) =>
						BookmarkActions.deleteBookmarkSuccess({
							message:
								response.message || "Xóa bookmark thành công",
						})
					),
					catchError((error) => {
						const errorResponse = error.error;
						return of(
							BookmarkActions.deleteBookmarkFailure({
								error:
									errorResponse?.message ||
										"Xóa bookmark thất bại",
							})
						);
					})
				)
			)
		)
	);

	createBookmarkSuccess$ = createEffect(
		() =>
			this.actions$.pipe(
				ofType(
					BookmarkActions.createBookmarkSuccess,
					BookmarkActions.deleteBookmarkSuccess
				),
				tap(({ message }) =>
					this.toastService.show(
						message || "Lưu bookmark thành công",
						"success"
					)
				)
			),
		{ dispatch: false }
	);

	bookmarkFailure$ = createEffect(
		() =>
			this.actions$.pipe(
				ofType(
					BookmarkActions.createBookmarkFailure,
					BookmarkActions.getAllBookmarksByUserIdAndTypeFailure,
					BookmarkActions.countBookmarksByUserIdAndTypeFailure,
					BookmarkActions.deleteBookmarkFailure
				),
				tap(({ error }) => this.toastService.show(error, "error"))
			),
		{ dispatch: false }
	);
}
