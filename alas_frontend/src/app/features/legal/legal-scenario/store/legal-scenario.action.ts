import { createAction, props } from "@ngrx/store";
import { LegalCategoryResponse, LegalScenario } from "../../../models/legal-scenario.model";
import { Page, PageInfo } from "@shared/models/api-response.model";
import { FilterScenarioRequest } from "@features/models/legal-scenario.model";

//get all scenarios
export const loadLegalScenarios = createAction(
  '[Legal Scenario] Load Legal Scenarios',
  props<{ page?: number; size?: number }>()
);

export const loadLegalScenariosSuccess = createAction(
  '[Legal Scenario] Load Legal Scenarios Success',
  props<{ page: Page<LegalScenario> }>()
);

export const loadLegalScenariosFailure = createAction(
  '[Legal Scenario] Load Legal Scenarios Failure',
  props<{ error: string }>()
);

//get scenario by id for detail page
export const loadLegalScenarioById = createAction(
  '[Legal Scenario] Load Legal Scenario By Id',
  props<{ id: number }>()
);

export const loadLegalScenarioByIdSuccess = createAction(
  '[Legal Scenario] Load Legal Scenario By Id Success',
  props<{ scenario: LegalScenario }>()
);

export const loadLegalScenarioByIdFailure = createAction(
  '[Legal Scenario] Load Legal Scenario By Id Failure',
  props<{ error: string }>()
);

// ==== Filter Scenarios ====
export const filterScenarios = createAction(
  "[Legal Scenario] Filter Scenarios",
  props<{ payload: FilterScenarioRequest }>()
)

export const filterScenariosSuccess = createAction(
  "[Legal Scenario] Filter Scenarios Success",
  props<{ payload: Page<LegalScenario> }>()
)

export const filterScenariosFailure = createAction(
  "[Legal Scenario] Filter Scenarios Failure",
  props<{ error: string }>()
)
// ==== Get All Categories ====
export const getAllCategories = createAction(
  "[Legal Scenario] Get All Categories"
);

export const getAllCategoriesSuccess = createAction(
  "[Legal Scenario] Get All Categories Success",
  props<{ categories: LegalCategoryResponse[] | null }>()
);

export const getAllCategoriesFailure = createAction(
  "[Legal Scenario] Get All Categories Failure",
  props<{ error: string }>()
);