import { BookmarkType } from "@shared/enums/bookmark-type.enum";

export interface CreateBookmarkRequest {
    userId: number;
    bookmarkType: BookmarkType;
    targetId: number;
}

export interface BookmarkResponse {
    id: number;
    userId: number;
    bookmarkType: BookmarkType;
    targetId: number;
    savedAt: string;
}

export interface BookmarkWithNameResponse extends BookmarkResponse {
    targetName: string;
}

export interface BookmarkCountByTypeResponse {
    bookmarkType: BookmarkType;
    quantity: number;
}

export interface BookmarksByTypeAndUserIdRequest {
    userId: number;
    bookmarkType: BookmarkType;
    page: number;
    size: number;
}

export interface BookmarkCountByTypeRequest {
    userId: number;
    bookmarkType: BookmarkType;
}

export interface DeleteBookmarkRequest {
    bookmarkId: number;
}