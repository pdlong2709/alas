import { createReducer, on } from '@ngrx/store';
import {
	SuggestedQuestionCategoryResponse,
	SuggestedQuestionResponse,
} from '@features/models/suggested-question.model';
import * as SuggestedQuestionActions from './suggested-question';

export interface SuggestedQuestionState {
	categories: SuggestedQuestionCategoryResponse[];
	questions: SuggestedQuestionResponse[];
	categoryLoading: boolean;
	questionLoading: boolean;
	mutating: boolean;
	error: string | null;
}

export const initialSuggestedQuestionState: SuggestedQuestionState = {
	categories: [],
	questions: [],
	categoryLoading: false,
	questionLoading: false,
	mutating: false,
	error: null,
};

export const suggestedQuestionReducer = createReducer(
	initialSuggestedQuestionState,

	on(SuggestedQuestionActions.loadCategories, (state) => ({
		...state,
		categoryLoading: true,
		error: null,
	})),
	on(SuggestedQuestionActions.loadCategoriesSuccess, (state, { categories }) => ({
		...state,
		categories,
		categoryLoading: false,
	})),
	on(SuggestedQuestionActions.loadCategoriesFailure, (state, { error }) => ({
		...state,
		categories: [],
		categoryLoading: false,
		error,
	})),

	on(SuggestedQuestionActions.loadQuestions, (state) => ({
		...state,
		questionLoading: true,
		error: null,
	})),
	on(SuggestedQuestionActions.loadQuestionsSuccess, (state, { questions }) => ({
		...state,
		questions,
		questionLoading: false,
	})),
	on(SuggestedQuestionActions.loadQuestionsFailure, (state, { error }) => ({
		...state,
		questions: [],
		questionLoading: false,
		error,
	})),

	on(
		SuggestedQuestionActions.createCategory,
		SuggestedQuestionActions.updateCategory,
		SuggestedQuestionActions.deleteCategory,
		SuggestedQuestionActions.createQuestion,
		SuggestedQuestionActions.updateQuestion,
		SuggestedQuestionActions.deleteQuestion,
		(state) => ({
			...state,
			mutating: true,
			error: null,
		})
	),

	on(
		SuggestedQuestionActions.createCategorySuccess,
		SuggestedQuestionActions.updateCategorySuccess,
		SuggestedQuestionActions.deleteCategorySuccess,
		SuggestedQuestionActions.createQuestionSuccess,
		SuggestedQuestionActions.updateQuestionSuccess,
		SuggestedQuestionActions.deleteQuestionSuccess,
		(state) => ({
			...state,
			mutating: false,
		})
	),

	on(
		SuggestedQuestionActions.createCategoryFailure,
		SuggestedQuestionActions.updateCategoryFailure,
		SuggestedQuestionActions.deleteCategoryFailure,
		SuggestedQuestionActions.createQuestionFailure,
		SuggestedQuestionActions.updateQuestionFailure,
		SuggestedQuestionActions.deleteQuestionFailure,
		(state, { error }) => ({
			...state,
			mutating: false,
			error,
		})
	)
);

