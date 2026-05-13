import { PrecedentResponse } from "@features/models/precedent.model";
import { createReducer, on } from "@ngrx/store";
import * as DetailEditPrecedentActions from "./detail-edit-precedent.action";

export interface detailEditPrecedentState {
    precedent: PrecedentResponse | null;
    isLoading: boolean;
    isEditLoading: boolean;
    error: string | null;
    editError: string | null;
}

export const initialDetailEditPrecedentState: detailEditPrecedentState = {
    precedent: null,
    isLoading: false,
    isEditLoading: false,
    error: null,
    editError: null,
}

export const detailEditPrecedentReducer = createReducer(
    initialDetailEditPrecedentState,
    // get precedent detail
    on(DetailEditPrecedentActions.getPrecedentDetail, (state) => ({
        ...state,
        isLoading: true,
        error: null,
        precedent: null,
    })),
    on(DetailEditPrecedentActions.getPrecedentDetailSuccess, (state, { precedent }) => ({
        ...state,
        isLoading: false,
        precedent,
    })),
    on(DetailEditPrecedentActions.getPrecedentDetailFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error,
    })),

    // edit precedent
    on(DetailEditPrecedentActions.editPrecedent, (state) => ({
        ...state,
        isEditLoading: true,
        editError: null,
    })),
    on(DetailEditPrecedentActions.editPrecedentSuccess, (state, { precedent }) => ({
        ...state,
        isEditLoading: false,
        precedent,
        editError: null,
    })),
    on(DetailEditPrecedentActions.editPrecedentFailure, (state, { error }) => ({
        ...state,
        isEditLoading: false,
        editError: error
    }))
);