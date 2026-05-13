import { createAction, props } from '@ngrx/store';
import {
	CreateSuggestedQuestionCategoryRequest,
	CreateSuggestedQuestionRequest,
	DeleteSuggestedQuestionCategoryRequest,
	DeleteSuggestedQuestionRequest,
	SuggestedQuestionCategoryResponse,
	SuggestedQuestionResponse,
	UpdateSuggestedQuestionCategoryRequest,
	UpdateSuggestedQuestionRequest,
} from '@features/models/suggested-question.model';

export const loadCategories = createAction('[Suggested Question] Load Categories');

export const loadCategoriesSuccess = createAction(
	'[Suggested Question] Load Categories Success',
	props<{ categories: SuggestedQuestionCategoryResponse[] }>()
);

export const loadCategoriesFailure = createAction(
	'[Suggested Question] Load Categories Failure',
	props<{ error: string }>()
);

export const loadQuestions = createAction(
	'[Suggested Question] Load Questions',
	props<{ categoryId?: number | null }>()
);

export const loadQuestionsSuccess = createAction(
	'[Suggested Question] Load Questions Success',
	props<{ questions: SuggestedQuestionResponse[] }>()
);

export const loadQuestionsFailure = createAction(
	'[Suggested Question] Load Questions Failure',
	props<{ error: string }>()
);

export const createCategory = createAction(
	'[Suggested Question] Create Category',
	props<{ payload: CreateSuggestedQuestionCategoryRequest }>()
);

export const createCategorySuccess = createAction(
	'[Suggested Question] Create Category Success',
	props<{ category: SuggestedQuestionCategoryResponse }>()
);

export const createCategoryFailure = createAction(
	'[Suggested Question] Create Category Failure',
	props<{ error: string }>()
);

export const updateCategory = createAction(
	'[Suggested Question] Update Category',
	props<{ payload: UpdateSuggestedQuestionCategoryRequest }>()
);

export const updateCategorySuccess = createAction(
	'[Suggested Question] Update Category Success',
	props<{ category: SuggestedQuestionCategoryResponse }>()
);

export const updateCategoryFailure = createAction(
	'[Suggested Question] Update Category Failure',
	props<{ error: string }>()
);

export const deleteCategory = createAction(
	'[Suggested Question] Delete Category',
	props<{ payload: DeleteSuggestedQuestionCategoryRequest }>()
);

export const deleteCategorySuccess = createAction(
	'[Suggested Question] Delete Category Success',
	props<{ id: number }>()
);

export const deleteCategoryFailure = createAction(
	'[Suggested Question] Delete Category Failure',
	props<{ error: string }>()
);

export const createQuestion = createAction(
	'[Suggested Question] Create Question',
	props<{ payload: CreateSuggestedQuestionRequest }>()
);

export const createQuestionSuccess = createAction(
	'[Suggested Question] Create Question Success',
	props<{ question: SuggestedQuestionResponse }>()
);

export const createQuestionFailure = createAction(
	'[Suggested Question] Create Question Failure',
	props<{ error: string }>()
);

export const updateQuestion = createAction(
	'[Suggested Question] Update Question',
	props<{ payload: UpdateSuggestedQuestionRequest }>()
);

export const updateQuestionSuccess = createAction(
	'[Suggested Question] Update Question Success',
	props<{ question: SuggestedQuestionResponse }>()
);

export const updateQuestionFailure = createAction(
	'[Suggested Question] Update Question Failure',
	props<{ error: string }>()
);

export const deleteQuestion = createAction(
	'[Suggested Question] Delete Question',
	props<{ payload: DeleteSuggestedQuestionRequest; categoryId?: number | null }>()
);

export const deleteQuestionSuccess = createAction(
	'[Suggested Question] Delete Question Success',
	props<{ id: number }>()
);

export const deleteQuestionFailure = createAction(
	'[Suggested Question] Delete Question Failure',
	props<{ error: string }>()
);
