import { EditPrecedentRequest, PrecedentResponse } from "@features/models/precedent.model";
import { createAction, props } from "@ngrx/store";

export const getPrecedentDetail = createAction(
    "[Detail Edit Precedent] Get Precedent Detail",
    props<{precedentId: number}>()
);

export const getPrecedentDetailSuccess = createAction(
    "[Detail Edit Precedent] Get Precedent Detail Success",
    props<{ precedent: PrecedentResponse | null }>()
);

export const getPrecedentDetailFailure = createAction(
    "[Detail Edit Precedent] Get Precedent Detail Failure",
    props<{ error: string }>()
);

export const editPrecedent = createAction(
    "[Detail Edit Precedent] Edit Precedent",
    props<{ payload: EditPrecedentRequest }>()
);

export const editPrecedentSuccess = createAction(
    "[Detail Edit Precedent] Edit Precedent Success",
    props<{ precedent: PrecedentResponse | null }>()
);

export const editPrecedentFailure = createAction(
    "[Detail Edit Precedent] Edit Precedent Failure",
    props<{ error: string }>()
);