import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CreatePrecedentState } from './create-precedent.reducer';

export const selectCreatePrecedentState = createFeatureSelector<CreatePrecedentState>('createPrecedent');

export const selectCreatePrecedentLoading = createSelector(
	selectCreatePrecedentState,
	(state) => state.creating
);

export const selectPublishCreatedPrecedentLoading = createSelector(
	selectCreatePrecedentState,
	(state) => state.publishing
);

export const selectCreatePrecedentError = createSelector(
	selectCreatePrecedentState,
	(state) => state.error
);

export const selectCreatedPrecedent = createSelector(
	selectCreatePrecedentState,
	(state) => state.createdPrecedent
);

export const selectCreatedPrecedentPublished = createSelector(
	selectCreatePrecedentState,
	(state) => state.published
);

export const selectPublishPrecedentError = createSelector(
    selectCreatePrecedentState,
    (state) => state.publishError
);