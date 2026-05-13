import { createAction, props } from "@ngrx/store";
import { AdminLegalScenarioResponse, ApproveScenarioRequest, CountScenarioByStatusResponse, FilterScenarioRequest, HandleRequestDeleteScenarioRequest, HandleRequestUnassignScenarioRequest, LegalScenario, RejectScenarioRequest } from "@features/models/legal-scenario.model";
import { PageInfo } from "@shared/models/api-response.model";
import { DeletePrecedentRequest, FilterPrecedentAdminRequest, PrecedentFilterResponse, PrecedentStatisticResponse, PublishPrecedentRequest } from "@features/models/precedent.model";

// ======== Filter/Search scenarios ========

export const filterScenarios = createAction(
    "[Admin Legal Scenario Management] Filter Scenarios",
    props<{ payload: FilterScenarioRequest }>()
);

export const filterScenariosSuccess = createAction(
    "[Admin Legal Scenario Management] Filter Scenarios Success",
    props<{ legalScenarios: AdminLegalScenarioResponse[] | [], pageInfo: PageInfo | undefined }>()
);

export const filterScenariosFailure = createAction(
    "[Admin Legal Scenario Management] Filter Scenarios Failure",
    props<{ error: string }>()
);

// ======== Reject scenario ========

export const rejectScenario = createAction(
    "[Admin Legal Scenario Management] Reject Scenario",
    props<{ payload: RejectScenarioRequest }>()
);

export const rejectScenarioSuccess = createAction(
    "[Admin Legal Scenario Management] Reject Scenario Success",
    props<{ scenarioId: number, rejectReason: string }>()
);

export const rejectScenarioFailure = createAction(
    "[Admin Legal Scenario Management] Reject Scenario Failure",
    props<{ error: string }>()
);

// ======== Approve scenario ========

export const approveScenario = createAction(
    "[Admin Legal Scenario Management] Approve Scenario",
    props<{ payload: ApproveScenarioRequest }>()
);

export const approveScenarioSuccess = createAction(
    "[Admin Legal Scenario Management] Approve Scenario Success",
    props<{ scenarioId: number }>()
);

export const approveScenarioFailure = createAction(
    "[Admin Legal Scenario Management] Approve Scenario Failure",
    props<{ error: string }>()
);

// ========= Count scenario by status ========

export const countScenarioByStatus = createAction(
    "[Admin Legal Scenario Management] Count Scenario By Status"
);

export const countScenarioByStatusSuccess = createAction(
    "[Admin Legal Scenario Management] Count Scenario By Status Success",
    props<{ countByStatus: CountScenarioByStatusResponse[] }>()
);

export const countScenarioByStatusFailure = createAction(
    "[Admin Legal Scenario Management] Count Scenario By Status Failure",
    props<{ error: string }>()
);

// ======== Handle Request Delete Scenario ========

export const handleRequestDeleteScenario = createAction(
    "[Admin Legal Scenario Management] Handle Request Delete Scenario",
    props<{ payload: HandleRequestDeleteScenarioRequest }>()
);

export const handleRequestDeleteScenarioSuccess = createAction(
    "[Admin Legal Scenario Management] Handle Request Delete Scenario Success",
    props<{ scenarioId: number, actionType: 'APPROVE' | 'REJECT'}>()
);

export const handleRequestDeleteScenarioFailure = createAction(
    "[Admin Legal Scenario Management] Handle Request Delete Scenario Failure",
    props<{ error: string }>()
);

// ======== Handle Request Unassign Scenario ========

export const handleRequestUnassignScenario = createAction(
    "[Admin Legal Scenario Management] Handle Request Unassign Scenario",
    props<{ payload: HandleRequestUnassignScenarioRequest }>()
);

export const handleRequestUnassignScenarioSuccess = createAction(
    "[Admin Legal Scenario Management] Handle Request Unassign Scenario Success",
    props<{ scenarioId: number, actionType: 'APPROVE' | 'REJECT'}>()
);

export const handleRequestUnassignScenarioFailure = createAction(
    "[Admin Legal Scenario Management] Handle Request Unassign Scenario Failure",
    props<{ error: string }>()
);


// ======== Precedent management ========
// filter precedents
export const filterPrecedents = createAction(
    "[Admin Legal Scenario Management] Filter Precedents",
    props<{ payload: FilterPrecedentAdminRequest }>()
);

export const filterPrecedentsSuccess = createAction(
    "[Admin Legal Scenario Management] Filter Precedents Success",
    props<{ precedents: PrecedentFilterResponse[] | [], pageInfo: PageInfo | undefined }>()
);

export const filterPrecedentsFailure = createAction(
    "[Admin Legal Scenario Management] Filter Precedents Failure",
    props<{ error: string }>()
);

// delete precedent
export const deletePrecedent = createAction(
    "[Admin Legal Scenario Management] Delete Precedent",
    props<{ payload: DeletePrecedentRequest }>()
);

export const deletePrecedentSuccess = createAction(
    "[Admin Legal Scenario Management] Delete Precedent Success",
    props<{ precedentId: number }>()
);

export const deletePrecedentFailure = createAction(
    "[Admin Legal Scenario Management] Delete Precedent Failure",
    props<{ error: string }>()
);

// publish precedent
export const publishPrecedent = createAction(
    "[Admin Legal Scenario Management] Publish Precedent",
    props<{ payload: PublishPrecedentRequest }>()
);

export const publishPrecedentSuccess = createAction(
    "[Admin Legal Scenario Management] Publish Precedent Success",
    props<{ precedentId: number }>()
);

export const publishPrecedentFailure = createAction(
    "[Admin Legal Scenario Management] Publish Precedent Failure",
    props<{ error: string }>()
);

// unpublish precedent
export const unPublishPrecedent = createAction(
    "[Admin Legal Scenario Management] UnPublish Precedent",
    props<{ payload: PublishPrecedentRequest }>()
);

export const unPublishPrecedentSuccess = createAction(
    "[Admin Legal Scenario Management] UnPublish Precedent Success",
    props<{precedentId: number}>()
);

export const unPublishPrecedentFailure = createAction(
    "[Admin Legal Scenario Management] UnPublish Precedent Failure",
    props<{ error: string }>()
);

// get precedent statistics
export const getPrecedentStatistics = createAction(
    "[Admin Legal Scenario Management] Get Precedent Statistics"
);

export const getPrecedentStatisticsSuccess = createAction(
    "[Admin Legal Scenario Management] Get Precedent Statistics Success",
    props<{ statistics: PrecedentStatisticResponse }>() 
);

export const getPrecedentStatisticsFailure = createAction(
    "[Admin Legal Scenario Management] Get Precedent Statistics Failure",
    props<{ error: string }>()
);