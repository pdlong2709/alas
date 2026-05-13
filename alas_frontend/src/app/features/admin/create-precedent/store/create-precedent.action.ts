import { createAction, props } from '@ngrx/store';
import { CreatePrecedentRequest, PrecedentResponse, PublishPrecedentRequest } from '@features/models/precedent.model';

export const createPrecedent = createAction(
	'[Create Precedent] Create Precedent',
	props<{ payload: CreatePrecedentRequest }>()
);

export const createPrecedentSuccess = createAction(
	'[Create Precedent] Create Precedent Success',
	props<{ precedent: PrecedentResponse }>()
);

export const createPrecedentFailure = createAction(
	'[Create Precedent] Create Precedent Failure',
	props<{ error: string }>()
);

export const publishCreatedPrecedent = createAction(
	'[Create Precedent] Publish Created Precedent',
	props<{ payload: PublishPrecedentRequest }>()
);

export const publishCreatedPrecedentSuccess = createAction(
	'[Create Precedent] Publish Created Precedent Success',
	props<{ precedentId: number }>()
);

export const publishCreatedPrecedentFailure = createAction(
	'[Create Precedent] Publish Created Precedent Failure',
	props<{ error: string }>()
);

export const resetCreatePrecedentState = createAction(
	'[Create Precedent] Reset Create Precedent State'
);
