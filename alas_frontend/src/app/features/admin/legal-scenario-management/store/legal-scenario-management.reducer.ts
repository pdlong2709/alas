import { createReducer, on } from "@ngrx/store";
import { AdminLegalScenarioResponse, CountScenarioByStatusResponse, LegalScenario } from "@features/models/legal-scenario.model";
import * as LegalScenarioMgmtActions from "./legal-scenario-management.action";
import { PageInfo } from "@shared/models/api-response.model";
import { ScenarioStatus } from "@shared/enums/legal-scenario.enum";
import { PrecedentFilterResponse, PrecedentStatisticResponse } from "@features/models/precedent.model";
import { PrecedentStatus } from "@shared/enums/precedent.enum";

// TODO: Bổ sung thêm state và reducer khi có API thật (delete, update, create, ...)
export interface LegalScenarioManagementState {
    scenarios: AdminLegalScenarioResponse[];
    scenarioLoading: boolean;
    countStatusLoading: boolean;
    rejectLoading: boolean;
    approveLoading: boolean;
    scenarioCountByStatus: CountScenarioByStatusResponse[];

    precedents: PrecedentFilterResponse[];
    precedentLoading: boolean;
    precedentStatisticLoading: boolean;
    publishPrecedentLoading: boolean;
    unPublishPrecedentLoading: boolean;
    deletePrecedentLoading: boolean;
    precedentStatistics: PrecedentStatisticResponse | null;
    error: string | null;
    pageInfo: PageInfo | undefined;
}

export const initialLegalScenarioMgmtState: LegalScenarioManagementState = {
    scenarios: [],
    scenarioLoading: false,
    countStatusLoading: false,
    rejectLoading: false,
    approveLoading: false,
    scenarioCountByStatus: [],

    precedents: [],
    precedentLoading: false,
    precedentStatisticLoading: false,
    publishPrecedentLoading: false,
    unPublishPrecedentLoading: false,
    deletePrecedentLoading: false,
    precedentStatistics: null,
    error: null,
    pageInfo: undefined,
};

export const legalScenarioMgmtReducer = createReducer(
    initialLegalScenarioMgmtState,

    // Filter/Search scenarios
    on(LegalScenarioMgmtActions.filterScenarios, (state) => ({
        ...state,
        scenarioLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.filterScenariosSuccess, (state, { legalScenarios, pageInfo }) => ({
        ...state,
        scenarioLoading: false,
        scenarios: legalScenarios,
        pageInfo: pageInfo,
        error: null,
    })),
    on(LegalScenarioMgmtActions.filterScenariosFailure, (state, { error }) => ({
        ...state,
        scenarioLoading: false,
        error: error,
        pageInfo: undefined,
        scenarios: [],
    })),

    // Reject scenario
    on(LegalScenarioMgmtActions.rejectScenario, (state) => ({
        ...state,
        rejectLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.rejectScenarioSuccess, (state, { scenarioId, rejectReason }) => ({
        ...state,
        rejectLoading: false,
        scenarios: state.scenarios.map(s => (s.id === scenarioId ? { ...s, scenarioStatus: ScenarioStatus.INVALID, rejectReason } : s)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.rejectScenarioFailure, (state, { error }) => ({
        ...state,
        rejectLoading: false,
        error: error,
    })),

    // Approve scenario
    on(LegalScenarioMgmtActions.approveScenario, (state) => ({
        ...state,
        approveLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.approveScenarioSuccess, (state, { scenarioId }) => ({
        ...state,
        approveLoading: false,
        scenarios: state.scenarios.map((s) => (s.id === scenarioId ? { ...s, scenarioStatus: ScenarioStatus.VALID } : s)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.approveScenarioFailure, (state, { error }) => ({
        ...state,
        approveLoading: false,
        error: error,
    })),

    // Count scenario by status
    on(LegalScenarioMgmtActions.countScenarioByStatus, (state) => ({
        ...state,
        countStatusLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.countScenarioByStatusSuccess, (state, { countByStatus }) => ({
        ...state,
        scenarioCountByStatus: countByStatus,
        countStatusLoading: false,
        error: null,
    })),
    on(LegalScenarioMgmtActions.countScenarioByStatusFailure, (state, { error }) => ({
        ...state,
        countStatusLoading: false,
        error: error,
    })),

    // Handle Request Delete Scenario
    on(LegalScenarioMgmtActions.handleRequestDeleteScenario, (state) => ({
        ...state,
        scenarioLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.handleRequestDeleteScenarioSuccess, (state, { scenarioId, actionType }) => ({
        ...state,
        scenarioLoading: false,
        scenarios: actionType == 'APPROVE'
            ? state.scenarios.filter(s => s.id !== scenarioId)
            : state.scenarios.map(s => (s.id === scenarioId ? { ...s, scenarioStatus: ScenarioStatus.VALID, reasonForDeleting: '' } : s)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.handleRequestDeleteScenarioFailure, (state, { error }) => ({
        ...state,
        scenarioLoading: false,
        error: error,
    })),

    // Handle Request Unassign Scenario
    on(LegalScenarioMgmtActions.handleRequestUnassignScenario, (state) => ({
        ...state,
        scenarioLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.handleRequestUnassignScenarioSuccess, (state, { scenarioId, actionType }) => ({
        ...state,
        scenarioLoading: false,
        scenarios: actionType == 'APPROVE'
            ? state.scenarios.map(s => (s.id === scenarioId ? { ...s, scenarioStatus: ScenarioStatus.VALID, assignedToAi: false } : s))
            : state.scenarios.map(s => (s.id === scenarioId ? { ...s, scenarioStatus: ScenarioStatus.VALID, assignedToAi: true, reasonForCancelling: '' } : s)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.handleRequestUnassignScenarioFailure, (state, { error }) => ({
        ...state,
        scenarioLoading: false,
        error: error,
    })),

    // =========== Precedent management ===========
    // Filter precedents
    on(LegalScenarioMgmtActions.filterPrecedents, (state) => ({
        ...state,
        precedentLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.filterPrecedentsSuccess, (state, { precedents, pageInfo }) => ({
        ...state,
        precedentLoading: false,
        precedents: precedents,
        pageInfo: pageInfo,
        error: null,
    })),
    on(LegalScenarioMgmtActions.filterPrecedentsFailure, (state, { error }) => ({
        ...state,
        precedentLoading: false,
        pageInfo: undefined,
        error: error,
    })),
    // Delete precedent
    on(LegalScenarioMgmtActions.deletePrecedent, (state) => ({
        ...state,
        deletePrecedentLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.deletePrecedentSuccess, (state, { precedentId }) => ({
        ...state,
        deletePrecedentLoading: false,
        precedents: state.precedents.map(p => (p.id === precedentId ? { ...p, precedentStatus: PrecedentStatus.DELETED } : p)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.deletePrecedentFailure, (state, { error }) => ({
        ...state,
        deletePrecedentLoading: false,
        error: error,
    })),
    // Publish precedent
    on(LegalScenarioMgmtActions.publishPrecedent, (state) => ({
        ...state,
        publishPrecedentLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.publishPrecedentSuccess, (state, { precedentId }) => ({
        ...state,
        publishPrecedentLoading: false,
        precedents: state.precedents.map(p => (p.id === precedentId ? { ...p, precedentStatus: PrecedentStatus.VALID } : p)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.publishPrecedentFailure, (state, { error }) => ({
        ...state,
        publishPrecedentLoading: false,
        error: error,
    })),

    // Unpublish precedent
    on(LegalScenarioMgmtActions.unPublishPrecedent, (state) => ({
        ...state,
        unPublishPrecedentLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.unPublishPrecedentSuccess, (state, { precedentId }) => ({
        ...state,
        unPublishPrecedentLoading: false,
        precedents: state.precedents.map(p => (p.id === precedentId ? { ...p, precedentStatus: PrecedentStatus.INVALID } : p)),
        error: null,
    })),
    on(LegalScenarioMgmtActions.unPublishPrecedentFailure, (state, { error }) => ({
        ...state,
        unPublishPrecedentLoading: false,
        error: error,
    })),

    // Get precedent statistics
    on(LegalScenarioMgmtActions.getPrecedentStatistics, (state) => ({
        ...state,
        precedentStatisticLoading: true,
        error: null,
    })),
    on(LegalScenarioMgmtActions.getPrecedentStatisticsSuccess, (state, { statistics }) => ({
        ...state,
        precedentStatisticLoading: false,
        precedentStatistics: statistics,
        error: null,
    })),
    on(LegalScenarioMgmtActions.getPrecedentStatisticsFailure, (state, { error }) => ({
        ...state,
        precedentStatisticLoading: false,
        error: error,
    })),
);
