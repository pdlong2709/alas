import { createFeatureSelector, createSelector } from "@ngrx/store";
import { DetailEditPolicyState } from "./detail-edit-policy.reducer";

export const selectDetailEditPolicyState = createFeatureSelector<DetailEditPolicyState>('detailEditPolicy');

export const selectGetDetailLoading = createSelector(
    selectDetailEditPolicyState,
    (state: DetailEditPolicyState) => state.getDetailLoading
);

export const selectGetDetailError = createSelector(
    selectDetailEditPolicyState,
    (state: DetailEditPolicyState) => state.getDetailError
);

export const selectPrivacyPolicyDetail = createSelector(
    selectDetailEditPolicyState,
    (state: DetailEditPolicyState) => state.privacyPolicyDetail
);

export const selectTermOfServiceDetail = createSelector(
    selectDetailEditPolicyState,
    (state: DetailEditPolicyState) => state.termOfServiceDetail
);

export const selectEditLoading = createSelector(
    selectDetailEditPolicyState,
    (state: DetailEditPolicyState) => state.editLoading
);

export const selectEditError = createSelector(
    selectDetailEditPolicyState,
    (state: DetailEditPolicyState) => state.editError
);