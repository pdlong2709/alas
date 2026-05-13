import { EditItemReferenceScenarioRequest, EditListReferenceScenarioRequest, ScenarioReferenceRequest, ScenarioReferenceResponse } from "@features/models/legal-reference.model";
import { AssignScenarioToAIRequest, CountScenarioByStatusRequest, CountScenarioByStatusResponse, CreateEditSubmitScenarioResponse, CreateScenarioRequest, DeleteScenarioRequest, DetailScenarioRequest, EditScenarioRequest, FilterScenarioRequest, LegalCategoryResponse, LegalScenario, LegalScenarioByUserRequest, SubmitScenarioRequest, UnAssignScenarioToAIRequest } from "@features/models/legal-scenario.model";
import { createAction, props } from "@ngrx/store";
import { PageInfo } from "@shared/models/api-response.model";

export const getAllLegalScenariosByUser = createAction(
    "[Legal Case Management] Get All Legal Scenarios By User",
    props<{ payload: LegalScenarioByUserRequest }>()
);

export const getAllLegalScenariosByUserSuccess = createAction(
    "[Legal Case Management] Get All Legal Scenarios By User Success",
    props<{ legalScenarios: LegalScenario[] | null, pageInfo: PageInfo }>()
);

export const getAllLegalScenariosByUserFailure = createAction(
    "[Legal Case Management] Get All Legal Scenarios By User Failure",
    props<{ error: string }>()
);

// ==== Categories ====
export const getAllCategories = createAction(
    "[Legal Case Management] Get All Categories"
);

export const getAllCategoriesSuccess = createAction(
    "[Legal Case Management] Get All Categories Success",
    props<{ categories: LegalCategoryResponse[] | null }>()
);

export const getAllCategoriesFailure = createAction(
    "[Legal Case Management] Get All Categories Failure",
    props<{ error: string }>()
);

// ==== Filter Scenarios ====
export const filterScenarios = createAction(
    "[Legal Case Management] Filter Scenarios",
    props<{ payload: FilterScenarioRequest }>()
);

export const filterScenariosSuccess = createAction(
    "[Legal Case Management] Filter Scenarios Success",
    props<{ legalScenarios: LegalScenario[] | null, pageInfo: PageInfo | null }>()
);

export const filterScenariosFailure = createAction(
    "[Legal Case Management] Filter Scenarios Failure",
    props<{ error: string }>()
);

// ==== Delete Scenario ====
export const deleteScenario = createAction(
    "[Legal Case Management] Delete Scenario",
    props<{ payload: DeleteScenarioRequest }>()
);

export const deleteScenarioSuccess = createAction(
    "[Legal Case Management] Delete Scenario Success",
    props<{ scenarioId: number }>()
);

export const deleteScenarioFailure = createAction(
    "[Legal Case Management] Delete Scenario Failure",
    props<{ error: string }>()
);

// ==== Submit Scenario ====
export const submitScenario = createAction(
    "[Legal Case Management] Submit Scenario",
    props<{ payload: SubmitScenarioRequest }>()
);

export const submitScenarioSuccess = createAction(
    "[Legal Case Management] Submit Scenario Success",
    props<{ crudScenario: CreateEditSubmitScenarioResponse | null }>()
);

export const submitScenarioFailure = createAction(
    "[Legal Case Management] Submit Scenario Failure",
    props<{ error: string }>()
);

// ==== Count Scenario By Status ====
export const countScenarioByStatus = createAction(
    "[Legal Case Management] Count Scenario By Status",
    props<{ payload: CountScenarioByStatusRequest }>()
);

export const countScenarioByStatusSuccess = createAction(
    "[Legal Case Management] Count Scenario By Status Success",
    props<{ counts: CountScenarioByStatusResponse[] | null }>()
);

export const countScenarioByStatusFailure = createAction(
    "[Legal Case Management] Count Scenario By Status Failure",
    props<{ error: string }>()
);

// ==== Assign Scenario to AI =====
export const assignScenarioToAI = createAction(
    "[Legal Case Management] Assign Scenario To AI",
    props<{ payload: AssignScenarioToAIRequest }>()
);

export const assignScenarioToAISuccess = createAction(
    "[Legal Case Management] Assign Scenario To AI Success",
    props<{ scenarioId: number }>()
);

export const assignScenarioToAIFailure = createAction(
    "[Legal Case Management] Assign Scenario To AI Failure",
    props<{ error: string }>()
);

// ==== UnAssign Scenario to AI =====
export const unAssignScenarioToAI = createAction(
    "[Legal Case Management] UnAssign Scenario To AI",
    props<{ payload: UnAssignScenarioToAIRequest }>()
);

export const unAssignScenarioToAISuccess = createAction(
    "[Legal Case Management] UnAssign Scenario To AI Success",
    props<{ scenarioId: number }>()
);

export const unAssignScenarioToAIFailure = createAction(
    "[Legal Case Management] UnAssign Scenario To AI Failure",
    props<{ error: string }>()
);

// ==== Create Scenario ======
export const resetCreatedScenario = createAction(
    "[Legal Case Management] Reset Created Scenario"
);
export const createScenario = createAction(
    "[Legal Case Management] Create Scenario",
    props<{ payload: CreateScenarioRequest }>()
);
export const createScenarioSuccess = createAction(
    "[Legal Case Management] Create Scenario Success",
    props<{ scenario: CreateEditSubmitScenarioResponse | null }>()
);
export const createScenarioFailure = createAction(
    "[Legal Case Management] Create Scenario Failure",
    props<{ error: string }>()
);

// ==== Get Detail Scenario ======
export const getDetailScenario = createAction(
    "[Legal Case Management] Get Detail Scenario",
    props<{ payload: DetailScenarioRequest }>()
);
export const getDetailScenarioSuccess = createAction(
    "[Legal Case Management] Get Detail Scenario Success",
    props<{ detailScenario: LegalScenario | null }>()
);
export const getDetailScenarioFailure = createAction(
    "[Legal Case Management] Get Detail Scenario Failure",
    props<{ error: string }>()
);
export const resetDetailScenario = createAction(
    "[Legal Case Management] Reset Detail Scenario"
);

// ==== Create Scenario Legal Reference ======
export const createScenarioLegalReference = createAction(
    "[Legal Case Management] Create Scenario Legal Reference",
    props<{ payload: ScenarioReferenceRequest }>()
);
export const createScenarioLegalReferenceSuccess = createAction(
    "[Legal Case Management] Create Scenario Legal Reference Success",
    props<{ reference: ScenarioReferenceResponse | null }>()
);
export const createScenarioLegalReferenceFailure = createAction(
    "[Legal Case Management] Create Scenario Legal Reference Failure",
    props<{ error: string }>()
);

// ==== Edit Scenario ======
export const editScenario = createAction(
    "[Legal Case Management] Edit Scenario",
    props<{ payload: EditScenarioRequest }>()
);
export const editScenarioSuccess = createAction(
    "[Legal Case Management] Edit Scenario Success",
    props<{ scenario: CreateEditSubmitScenarioResponse | null }>()
);
export const editScenarioFailure = createAction(
    "[Legal Case Management] Edit Scenario Failure",
    props<{ error: string }>()
);

// ==== Edit List Reference Scenario ======
export const editListReferenceScenario = createAction(
    "[Legal Case Management] Edit List Reference Scenario",
    props<{ payload: EditListReferenceScenarioRequest }>()
);
export const editListReferenceScenarioSuccess = createAction(
    "[Legal Case Management] Edit List Reference Scenario Success"
);
export const editListReferenceScenarioFailure = createAction(
    "[Legal Case Management] Edit List Reference Scenario Failure",
    props<{ error: string }>()
);

// ==== Edit Item Reference Scenario ======
export const editItemReferenceScenario = createAction(
    "[Legal Case Management] Edit Item Reference Scenario",
    props<{ payload: EditItemReferenceScenarioRequest }>()
);
export const editItemReferenceScenarioSuccess = createAction(
    "[Legal Case Management] Edit Item Reference Scenario Success"
);
export const editItemReferenceScenarioFailure = createAction(
    "[Legal Case Management] Edit Item Reference Scenario Failure",
    props<{ error: string }>()
);