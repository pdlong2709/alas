import { createAction, props } from "@ngrx/store";
import {
	BookmarkCountByTypeRequest,
	BookmarkCountByTypeResponse,
	BookmarkResponse,
	BookmarksByTypeAndUserIdRequest,
	BookmarkWithNameResponse,
	CreateBookmarkRequest,
	DeleteBookmarkRequest,
} from "@features/models/bookmark.model";
import { PageInfo } from "@shared/models/api-response.model";

// Create Bookmark
export const createBookmark = createAction(
	"[Bookmark] Create Bookmark",
	props<{ payload: CreateBookmarkRequest }>()
);

export const createBookmarkSuccess = createAction(
	"[Bookmark] Create Bookmark Success",
	props<{ bookmark: BookmarkResponse | null; message: string }>()
);

export const createBookmarkFailure = createAction(
	"[Bookmark] Create Bookmark Failure",
	props<{ error: string }>()
);

// Get All Bookmarks By UserId And Type
export const getAllBookmarksByUserIdAndType = createAction(
	"[Bookmark] Get All Bookmarks By UserId And Type",
	props<{ payload: BookmarksByTypeAndUserIdRequest }>()
);

export const getAllBookmarksByUserIdAndTypeSuccess = createAction(
	"[Bookmark] Get All Bookmarks By UserId And Type Success",
	props<{ bookmarks: BookmarkWithNameResponse[] | null; pageInfo: PageInfo }>()
);

export const getAllBookmarksByUserIdAndTypeFailure = createAction(
	"[Bookmark] Get All Bookmarks By UserId And Type Failure",
	props<{ error: string }>()
);

// Count Bookmarks By UserId And Type
export const countBookmarksByUserIdAndType = createAction(
	"[Bookmark] Count Bookmarks By UserId And Type",
	props<{ payload: BookmarkCountByTypeRequest }>()
);

export const countBookmarksByUserIdAndTypeSuccess = createAction(
	"[Bookmark] Count Bookmarks By UserId And Type Success",
	props<{ result: BookmarkCountByTypeResponse }>()
);

export const countBookmarksByUserIdAndTypeFailure = createAction(
	"[Bookmark] Count Bookmarks By UserId And Type Failure",
	props<{ error: string }>()
);

// Delete Bookmark
export const deleteBookmark = createAction(
	"[Bookmark] Delete Bookmark",
	props<{ payload: DeleteBookmarkRequest }>()
);

export const deleteBookmarkSuccess = createAction(
	"[Bookmark] Delete Bookmark Success",
	props<{ message: string }>()
);

export const deleteBookmarkFailure = createAction(
	"[Bookmark] Delete Bookmark Failure",
	props<{ error: string }>()
);

export const clearBookmarkState = createAction(
	"[Bookmark] Clear State"
);
