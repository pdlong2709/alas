import { createReducer, on } from "@ngrx/store";
import * as BookmarkActions from "./bookmark.action";
import { BookmarkResponse, BookmarkWithNameResponse } from "@features/models/bookmark.model";
import { BookmarkType } from "@shared/enums/bookmark-type.enum";
import { PageInfo } from "@shared/models/api-response.model";

export interface BookmarkState {
	loading: boolean;
	listLoading: boolean;
	deleteLoading: boolean;
	pendingDeleteBookmarkId: number | null;
	error: string | null;
	countLoading: boolean;
	createdBookmark: BookmarkResponse | null;
	bookmarks: BookmarkWithNameResponse[] | null;
	bookmarkCountByType: Partial<Record<BookmarkType, number>>;
	pageInfo: PageInfo | undefined;
}

export const initialBookmarkState: BookmarkState = {
	loading: false,
	listLoading: false,
	deleteLoading: false,
	pendingDeleteBookmarkId: null,
	error: null,
	countLoading: false,
	createdBookmark: null,
	bookmarks: null,
	bookmarkCountByType: {},
	pageInfo: undefined,
};

export const bookmarkReducer = createReducer(
	initialBookmarkState,

	on(BookmarkActions.createBookmark, (state) => ({
		...state,
		loading: true,
		error: null,
	})),
	on(BookmarkActions.createBookmarkSuccess, (state, { bookmark }) => ({
		...state,
		loading: false,
		createdBookmark: bookmark,
	})),
	on(BookmarkActions.createBookmarkFailure, (state, { error }) => ({
		...state,
		loading: false,
		error: error,
	})),

	on(BookmarkActions.getAllBookmarksByUserIdAndType, (state) => ({
		...state,
		listLoading: true,
		error: null,
	})),
	on(
		BookmarkActions.getAllBookmarksByUserIdAndTypeSuccess,
		(state, { bookmarks, pageInfo }) => ({
			...state,
			listLoading: false,
			bookmarks: bookmarks,
			pageInfo: pageInfo,
		})
	),
	on(
		BookmarkActions.getAllBookmarksByUserIdAndTypeFailure,
		(state, { error }) => ({
			...state,
			listLoading: false,
			error: error,
			bookmarks: null,
			pageInfo: undefined,
		})
	),

	on(BookmarkActions.countBookmarksByUserIdAndType, (state) => ({
		...state,
		countLoading: true,
		error: null,
	})),
	on(
		BookmarkActions.countBookmarksByUserIdAndTypeSuccess,
		(state, { result }) => ({
			...state,
			countLoading: false,
			bookmarkCountByType: {
				...state.bookmarkCountByType,
				[result.bookmarkType]: result.quantity,
			},
		})
	),
	on(BookmarkActions.countBookmarksByUserIdAndTypeFailure, (state, { error }) => ({
		...state,
		countLoading: false,
		error,
	})),

	on(BookmarkActions.deleteBookmark, (state, { payload }) => ({
		...state,
		deleteLoading: true,
		pendingDeleteBookmarkId: payload.bookmarkId,
		error: null,
	})),
	on(BookmarkActions.deleteBookmarkSuccess, (state) => ({
		...state,
		deleteLoading: false,
		pendingDeleteBookmarkId: null,
		bookmarks: state.bookmarks
			? state.bookmarks.filter(
					(bookmark) => bookmark.id !== state.pendingDeleteBookmarkId
			  )
			: state.bookmarks,
	})),
	on(BookmarkActions.deleteBookmarkFailure, (state, { error }) => ({
		...state,
		deleteLoading: false,
		pendingDeleteBookmarkId: null,
		error,
	})),

	on(BookmarkActions.clearBookmarkState, () => ({
		...initialBookmarkState,
	}))
);
