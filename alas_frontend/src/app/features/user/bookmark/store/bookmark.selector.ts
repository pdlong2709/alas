import { createFeatureSelector, createSelector } from "@ngrx/store";
import { BookmarkState } from "./bookmark.reducer";
import { BookmarkType } from "@shared/enums/bookmark-type.enum";

export const selectBookmarkState =
	createFeatureSelector<BookmarkState>("bookmark");

export const selectBookmarkLoading = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.loading
);

export const selectBookmarkListLoading = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.listLoading
);

export const selectBookmarkDeleteLoading = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.deleteLoading
);

export const selectBookmarkCountLoading = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.countLoading
);

export const selectBookmarkIsLoading = createSelector(
	selectBookmarkState,
	(state: BookmarkState) =>
		state.loading || state.listLoading || state.deleteLoading
);

export const selectBookmarkError = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.error
);

export const selectCreatedBookmark = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.createdBookmark
);

export const selectBookmarks = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.bookmarks
);

export const selectBookmarkPageInfo = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.pageInfo
);

export const selectBookmarkCountByTypeMap = createSelector(
	selectBookmarkState,
	(state: BookmarkState) => state.bookmarkCountByType
);

export const selectBookmarkCountByType = (type: BookmarkType) =>
	createSelector(selectBookmarkCountByTypeMap, (countMap) => countMap[type] || 0);
