import { createReducer, on } from '@ngrx/store';
import { TermOfService } from '../../../models/term-of-service.model';
import * as ActionsService from './term-of-service.action';

export interface TermOfServiceState {
  services: TermOfService[];
  loading: boolean;
  error: string | null;
}

export const initialState: TermOfServiceState = {
  services: [],
  loading: false,
  error: null
};

export const termOfServiceReducer = createReducer(
  initialState,

  on(ActionsService.loadTermOfServices, state => ({
    ...state,
    loading: true,
    error: null
  })),

  on(ActionsService.loadTermOfServicesSuccess, (state, { services }) => ({
    ...state,
    services,
    loading: false
  })),

  on(ActionsService.loadTermOfServicesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(ActionsService.filterTermOfServices, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ActionsService.filterTermOfServicesSuccess, (state, { filteredServices }) => ({
    ...state,
    services: filteredServices,
    loading: false
  })),
  on(ActionsService.filterTermOfServicesFailure, (state, { error }) => ({
    ...state,
    services: [],
    loading: false,
    error
  }))
);