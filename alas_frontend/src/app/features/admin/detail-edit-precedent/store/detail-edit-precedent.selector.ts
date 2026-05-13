import { createFeatureSelector, createSelector } from "@ngrx/store";
import { detailEditPrecedentState } from "./detail-edit-precedent.reducer";

export const selectDetailEditPrecedentState = createFeatureSelector<detailEditPrecedentState>('detailEditPrecedent');

export const selectPrecedent = createSelector(
    selectDetailEditPrecedentState,
    (state) => state.precedent
);

export const selectIsLoading = createSelector(
    selectDetailEditPrecedentState,
    (state) => state.isLoading
);

export const selectIsEditLoading = createSelector(
    selectDetailEditPrecedentState,
    (state) => state.isEditLoading
);

export const selectError = createSelector(
    selectDetailEditPrecedentState,
    (state) => state.error
);

export const selectEditError = createSelector(
    selectDetailEditPrecedentState,
    (state) => state.editError
);