//request interface for backend
export interface CreateSuggestedQuestionCategoryRequest {
    name: string;
}
export interface UpdateSuggestedQuestionCategoryRequest {
    id: number;
    name: string;
}
export interface DeleteSuggestedQuestionCategoryRequest {
    id: number;
}

export interface CreateSuggestedQuestionRequest {
    categoryId: number;
    question: string;
}

export interface UpdateSuggestedQuestionRequest {
    id: number;
    categoryId: number;
    question: string;
}

export interface DeleteSuggestedQuestionRequest {
    id: number;
}

export interface SearchSuggestedQuestionRequest {
    keyword?: string;
    categoryId?: number;
    limit?: number;
}

export interface GetSuggestedQuestionListRequest {
    categoryId?: number;
}
//response interface for frontend
export interface SuggestedQuestionCategoryResponse {
    id: number;
    name: string;
}

export interface SuggestedQuestionResponse {
    id: number;
    question: string;
    categoryId: number;
    categoryName: string;
    status: string;
}