import { createReducer, on } from '@ngrx/store';
import { PrecedentResponse } from '@features/models/precedent.model';
import * as CreatePrecedentActions from './create-precedent.action';

export interface CreatePrecedentState {
	creating: boolean;
	publishing: boolean;
	error: string | null;
    publishError: string | null;
	createdPrecedent: PrecedentResponse | null;
	published: boolean;
}

export const initialCreatePrecedentState: CreatePrecedentState = {
	creating: false,
	publishing: false,
	error: null,
    publishError: null,
	createdPrecedent: null,
	published: false,
};

export const createPrecedentReducer = createReducer(
	initialCreatePrecedentState,
	on(CreatePrecedentActions.createPrecedent, (state) => ({
		...state,
		creating: true,
		error: null,
		published: false,
	})),
	on(CreatePrecedentActions.createPrecedentSuccess, (state, { precedent }) => ({
		...state,
		creating: false,
		createdPrecedent: precedent,
		error: null,
	})),
	on(CreatePrecedentActions.createPrecedentFailure, (state, { error }) => ({
		...state,
		creating: false,
		error,
	})),
	on(CreatePrecedentActions.publishCreatedPrecedent, (state) => ({
		...state,
		publishing: true,
		error: null,
		publishError: null,
	})),
	on(CreatePrecedentActions.publishCreatedPrecedentSuccess, (state) => ({
		...state,
		publishing: false,
		published: true,
        publishError: null,
	})),
	on(CreatePrecedentActions.publishCreatedPrecedentFailure, (state, { error }) => ({
		...state,
		publishing: false,
		publishError: error,
	})),
	on(CreatePrecedentActions.resetCreatePrecedentState, () => ({
		...initialCreatePrecedentState,
	}))
);
