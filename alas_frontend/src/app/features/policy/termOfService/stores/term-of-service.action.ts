import { createAction, props } from '@ngrx/store';
import { TermOfService } from '../../../models/term-of-service.model';

export const loadTermOfServices = createAction(
  '[Term of Service] Load',
  props<{ status: 'ACTIVE' | 'INACTIVE' }>()
);

export const loadTermOfServicesSuccess = createAction(
  '[Term of Service] Load Success',
  props<{ services: TermOfService[] }>()
);

export const loadTermOfServicesFailure = createAction(
  '[Term of Service] Load Failure',
  props<{ error: string }>()
);

export const filterTermOfServices = createAction(
  '[Term of Service] Filter',
  props<{ searchTerm: string }>()
);

export const filterTermOfServicesSuccess = createAction(
  '[Term of Service] Filter Success',
  props<{ filteredServices: TermOfService[] }>()
);

export const filterTermOfServicesFailure = createAction(
  '[Term of Service] Filter Failure',
  props<{ error: string }>()
);