import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SuggestedQuestionState } from './suggested-question.reducer';

export const selectSuggestedQuestionState = createFeatureSelector<SuggestedQuestionState>('suggestedQuestion');

export const selectSuggestedCategories = createSelector(
	selectSuggestedQuestionState,
	(state: SuggestedQuestionState) => state.categories
);

export const selectSuggestedQuestions = createSelector(
	selectSuggestedQuestionState,
	(state: SuggestedQuestionState) => state.questions
);

export const selectSuggestedCategoryLoading = createSelector(
	selectSuggestedQuestionState,
	(state: SuggestedQuestionState) => state.categoryLoading
);

export const selectSuggestedQuestionLoading = createSelector(
	selectSuggestedQuestionState,
	(state: SuggestedQuestionState) => state.questionLoading
);

export const selectSuggestedMutating = createSelector(
	selectSuggestedQuestionState,
	(state: SuggestedQuestionState) => state.mutating
);

export const selectSuggestedError = createSelector(
	selectSuggestedQuestionState,
	(state: SuggestedQuestionState) => state.error
);
