import { CountScenarioByStatusResponse, CreateEditSubmitScenarioResponse, LegalCategoryResponse, LegalScenario } from "@features/models/legal-scenario.model";
import { createReducer, on } from "@ngrx/store";
import * as LegalCaseMngActions from "./legal-case-management.action";
import { PageInfo } from "@shared/models/api-response.model";
import { ScenarioStatus } from "@shared/enums/legal-scenario.enum";

export interface legalCaseMngState {
    scenariosLoading: boolean,
    categoriesLoading: boolean,
    filterLoading: boolean,
    deleteLoading: boolean,
    submitLoading: boolean,
    assignLoading: boolean,
    createLoading: boolean,
    editLoading: boolean,
    referenceLoading: boolean,
    detailLoading: boolean,
    error: string | null,
    legalScenarios: LegalScenario[] | null,
    LegalCategories: LegalCategoryResponse[] | null,
    scenarioStatusCounts?: CountScenarioByStatusResponse[] | null
    pageInfo?: PageInfo,
    createdScenario: CreateEditSubmitScenarioResponse | null,
    editedScenario: CreateEditSubmitScenarioResponse | null,
    detailScenario: LegalScenario | null,
}

export const initialLegalCaseMngState: legalCaseMngState = {
    scenariosLoading: false,
    categoriesLoading: false,
    filterLoading: false,
    deleteLoading: false,
    submitLoading: false,
    assignLoading: false,
    createLoading: false,
    editLoading: false,
    referenceLoading: false,
    detailLoading: false,
    error: null,
    legalScenarios: null,
    LegalCategories: null,
    scenarioStatusCounts: null,
    pageInfo: undefined,
    createdScenario: null,
    editedScenario: null,
    detailScenario: null,
}

export const legalCaseMngReducer = createReducer(
    initialLegalCaseMngState,
    // ==== Reset created scenario ====
    on(LegalCaseMngActions.resetCreatedScenario, (state) => ({
        ...state,
        createdScenario: null,
    })),
    // ==== Get all legal scenarios by user ====
    on(LegalCaseMngActions.getAllLegalScenariosByUser, (state) => ({
        ...state,
        scenariosLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.getAllLegalScenariosByUserSuccess, (state, { legalScenarios, pageInfo }) => ({
        ...state,
        scenariosLoading: false,
        legalScenarios: legalScenarios,
        pageInfo: pageInfo
    })),
    on(LegalCaseMngActions.getAllLegalScenariosByUserFailure, (state, { error }) => ({
        ...state,
        scenariosLoading: false,
        error: error,
        pageInfo: undefined,
        legalScenarios: null
    })),
    // ==== Get all categories ====
    on(LegalCaseMngActions.getAllCategories, (state) => ({
        ...state,
        categoriesLoading: true
    })),
    on(LegalCaseMngActions.getAllCategoriesSuccess, (state, { categories }) => ({
        ...state,
        categoriesLoading: false,
        LegalCategories: categories
    })),
    on(LegalCaseMngActions.getAllCategoriesFailure, (state, { error }) => ({
        ...state,
        categoriesLoading: false,
        error: error
    })),
    // ==== Filter scenarios ====
    on(LegalCaseMngActions.filterScenarios, (state) => ({
        ...state,
        filterLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.filterScenariosSuccess, (state, { legalScenarios, pageInfo }) => ({
        ...state,
        filterLoading: false,
        legalScenarios: legalScenarios,
        pageInfo: pageInfo || undefined
    })),
    on(LegalCaseMngActions.filterScenariosFailure, (state, { error }) => ({
        ...state,
        filterLoading: false,
        error: error,
        pageInfo: undefined,
        legalScenarios: null
    })),
    // ==== Delete scenario ====
    on(LegalCaseMngActions.deleteScenario, (state) => ({
        ...state,
        deleteLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.deleteScenarioSuccess, (state, { scenarioId }) => ({
        ...state,
        deleteLoading: false,
        legalScenarios: state.legalScenarios ?
            state.legalScenarios.map(scenario => scenario.id == scenarioId ? {...scenario, scenarioStatus: ScenarioStatus.PENDING_DELETE} : scenario)
            : null,
        pageInfo: state.pageInfo
    })),
    on(LegalCaseMngActions.deleteScenarioFailure, (state, { error }) => ({
        ...state,
        deleteLoading: false,
        error: error
    })),
    // ==== Submit scenario ====
    on(LegalCaseMngActions.submitScenario, (state) => ({
        ...state,
        submitLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.submitScenarioSuccess, (state, { crudScenario }) => ({
        ...state,
        submitLoading: false,
        legalScenarios: state.legalScenarios
            ? state.legalScenarios.map(scenario => scenario.id === crudScenario?.id
                ? { ...scenario, scenarioStatus: crudScenario.scenarioStatus }
                : scenario)
            : null
    })),
    on(LegalCaseMngActions.submitScenarioFailure, (state, { error }) => ({
        ...state,
        submitLoading: false,
        error: error
    })),
    // ==== Count scenario by status ====
    on(LegalCaseMngActions.countScenarioByStatus, (state) => ({
        ...state,
        error: null,
        scenarioStatusCounts: null
    })),
    on(LegalCaseMngActions.countScenarioByStatusSuccess, (state, { counts }) => ({
        ...state,
        scenarioStatusCounts: counts
    })),
    on(LegalCaseMngActions.countScenarioByStatusFailure, (state, { error }) => ({
        ...state,
        error: error,
        scenarioStatusCounts: null
    })),

    // ==== Assign scenario to AI ====
    on(LegalCaseMngActions.assignScenarioToAI, (state) => ({
        ...state,
        error: null
    })),
    on(LegalCaseMngActions.assignScenarioToAISuccess, (state, { scenarioId }) => ({
        ...state,
        legalScenarios: state.legalScenarios
            ? state.legalScenarios.map(scenario => scenario.id === scenarioId
                ? { ...scenario, assignedToAi: true }
                : scenario)
            : null
    })),
    on(LegalCaseMngActions.assignScenarioToAIFailure, (state, { error }) => ({
        ...state,
        error: error
    })),

    // ==== UnAssign scenario to AI ====
    on(LegalCaseMngActions.unAssignScenarioToAI, (state) => ({
        ...state,
        error: null
    })),
    on(LegalCaseMngActions.unAssignScenarioToAISuccess, (state, { scenarioId }) => ({
        ...state,
        legalScenarios: state.legalScenarios
            ? state.legalScenarios.map(scenario => scenario.id === scenarioId
                ? { ...scenario, assignedToAi: true, reasonForCancelling: null, scenarioStatus: ScenarioStatus.PENDING_UNASSIGN }
                : scenario)
            : null
    })),
    on(LegalCaseMngActions.unAssignScenarioToAIFailure, (state, { error }) => ({
        ...state,
        error: error
    })),

    // ==== Create Scenario ====
    on(LegalCaseMngActions.createScenario, (state) => ({
        ...state,
        createLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.createScenarioSuccess, (state, { scenario }) => ({
        ...state,
        createLoading: false,
        createdScenario: scenario,
    })),
    on(LegalCaseMngActions.createScenarioFailure, (state, { error }) => ({
        ...state,
        createLoading: false,
        error: error
    })),
    // ==== Create Scenario Legal Reference ====
    on(LegalCaseMngActions.createScenarioLegalReference, (state) => ({
        ...state,
        referenceLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.createScenarioLegalReferenceSuccess, (state) => ({
        ...state,
        referenceLoading: false,
        error: null
    })),
    on(LegalCaseMngActions.createScenarioLegalReferenceFailure, (state, { error }) => ({
        ...state,
        referenceLoading: false,
        error: error
    })),
    // ==== Get Detail Scenario ====
    on(LegalCaseMngActions.getDetailScenario, (state) => ({
        ...state,
        detailLoading: true,
        error: null,
        detailScenario: null
    })),
    on(LegalCaseMngActions.getDetailScenarioSuccess, (state, { detailScenario }) => ({
        ...state,
        detailLoading: false,
        detailScenario: detailScenario
    })),
    on(LegalCaseMngActions.getDetailScenarioFailure, (state, { error }) => ({
        ...state,
        detailLoading: false,
        error: error,
        detailScenario: null
    })),
    on(LegalCaseMngActions.resetDetailScenario, (state) => ({
        ...state,
        detailScenario: null,
        detailLoading: false
    })),
    // ==== Edit Scenario ====
    on(LegalCaseMngActions.editScenario, (state) => ({
        ...state,
        editLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.editScenarioSuccess, (state, { scenario }) => ({
        ...state,
        editLoading: false,
        editedScenario: scenario,
        legalScenarios: state.legalScenarios ? state.legalScenarios.map(s => s.id === scenario?.id
            ? { ...s, ...scenario }
            : s)
            : null,
    })),
    on(LegalCaseMngActions.editScenarioFailure, (state, { error }) => ({
        ...state, editLoading: false,
        error: error
    })),

    // ==== Edit List Reference Scenario ====
    on(LegalCaseMngActions.editListReferenceScenario, (state) => ({
        ...state,
        referenceLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.editListReferenceScenarioSuccess, (state) => ({
        ...state,
        referenceLoading: false,
        error: null
    })),
    on(LegalCaseMngActions.editListReferenceScenarioFailure, (state, { error }) => ({
        ...state,
        referenceLoading: false,
        error: error
    })),

    // ==== Edit Item Reference Scenario ====
    on(LegalCaseMngActions.editItemReferenceScenario, (state) => ({
        ...state,
        referenceLoading: true,
        error: null
    })),
    on(LegalCaseMngActions.editItemReferenceScenarioSuccess, (state) => ({
        ...state,
        referenceLoading: false,
        error: null
    })),
    on(LegalCaseMngActions.editItemReferenceScenarioFailure, (state, { error }) => ({
        ...state,
        referenceLoading: false,
        error: error
    })),

);