import { createReducer, on } from '@ngrx/store';
import * as LegalSituationActions from './legal-situation.action';
import {
  LegalScenario,
  Category,
  ScenarioReference,
} from '../../../models/legal-scenario-guest.model';
import { PrecedentResponse } from '@features/models/precedent.model';
import { ScenarioReferenceResponse } from '@features/models/legal-reference.model';
import { PageInfo } from '@shared/models/api-response.model';

export interface LegalSituationState {
  scenarios: LegalScenario[];
  filteredScenarios: LegalScenario[];
  categories: Category[];
  references: ScenarioReferenceResponse[];
  selectedScenario: LegalScenario | null;
  precedents: PrecedentResponse[];
  selectedPrecedent: PrecedentResponse | null;

  // Pagination
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasMore: boolean;

  precedentPageInfo: PageInfo | undefined;

  // Filters
  currentFilter: LegalSituationActions.FilterScenarioRequest;

  // Loading states
  loading: boolean;
  error: string | null;
  categoriesLoading: boolean;
  categoriesError: string | null;
  referencesLoading: boolean;
  referencesError: string | null;
  filterLoading: boolean;
  filterError: string | null;
  precedentLoading: boolean;
  precedentError: string | null;
  scenarioDetailLoading: boolean;

  activatedPrecedentId: number | null;
  activatedScenarioId: number | null;
}

export const initialState: LegalSituationState = {
  scenarios: [],
  filteredScenarios: [],
  categories: [],
  references: [],
  selectedScenario: null,
  precedents: [],
  selectedPrecedent: null,

  // Pagination
  currentPage: 0,
  pageSize: 5,
  totalElements: 0,
  totalPages: 0,
  hasMore: false,
  precedentPageInfo: undefined,

  // Filters
  currentFilter: {
    category: null,
    relatedLaw: null,
    title: null,
    scenarioNumber: null,
    page: 0,
    size: 5,
  },

  // Loading states
  loading: false,
  error: null,
  categoriesLoading: false,
  categoriesError: null,
  referencesLoading: false,
  referencesError: null,
  filterLoading: false,
  filterError: null,
  precedentLoading: false,
  precedentError: null,
  scenarioDetailLoading: false,

  activatedPrecedentId: null,
  activatedScenarioId: null,
};

export const legalSituationReducer = createReducer(
  initialState,

  // Load scenarios
  on(
    LegalSituationActions.loadLegalScenarios,
    (state, { page = 0, size = 5 }) => ({
      ...state,
      loading: true,
      error: null,
      currentPage: page,
      pageSize: size,
    }),
  ),

  on(
    LegalSituationActions.loadLegalScenariosSuccess,
    (state, { response }) => ({
      ...state,
      scenarios: response.content,
      filteredScenarios: response.content,
      totalElements: response.totalElements,
      totalPages: response.totalPages,
      currentPage: response.number,
      pageSize: response.size,
      hasMore: !response.last,
      loading: false,
    }),
  ),

  on(LegalSituationActions.loadLegalScenariosFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Filter scenarios
  on(LegalSituationActions.filterScenarios, (state, { filter }) => ({
    ...state,
    filterLoading: true,
    filterError: null,
    currentFilter: { ...filter, page: 0, size: state.pageSize },
    currentPage: 0,
  })),

  on(LegalSituationActions.filterScenariosSuccess, (state, { response }) => ({
    ...state,
    filteredScenarios: response.content,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
    currentPage: response.number,
    pageSize: response.size,
    hasMore: !response.last,
    filterLoading: false,
  })),

  on(LegalSituationActions.filterScenariosFailure, (state, { error }) => ({
    ...state,
    filterLoading: false,
    filterError: error,
    filteredScenarios: [],
    totalElements: 0,
    totalPages: 0,
    currentPage: 0,
    hasMore: false,
    scenarios: [],
  })),

  // Load more scenarios
  on(LegalSituationActions.loadMoreScenarios, (state, { page, size }) => ({
    ...state,
    loading: true,
    currentPage: page,
    pageSize: size,
  })),

  // Set page
  on(LegalSituationActions.setPage, (state, { page }) => ({
    ...state,
    currentPage: page,
  })),

  on(LegalSituationActions.setPageSize, (state, { size }) => ({
    ...state,
    pageSize: size,
  })),

  // Load categories
  on(LegalSituationActions.loadCategories, (state) => ({
    ...state,
    categoriesLoading: true,
    categoriesError: null,
  })),

  on(LegalSituationActions.loadCategoriesSuccess, (state, { categories }) => ({
    ...state,
    categories,
    categoriesLoading: false,
  })),

  on(LegalSituationActions.loadCategoriesFailure, (state, { error }) => ({
    ...state,
    categoriesLoading: false,
    categoriesError: error,
    categories: [],
  })),

  // Load references
  on(LegalSituationActions.loadReferences, (state) => ({
    ...state,
    referencesLoading: true,
    referencesError: null,
  })),

  on(LegalSituationActions.loadReferencesSuccess, (state, { references }) => ({
    ...state,
    references,
    referencesLoading: false,
  })),

  on(LegalSituationActions.loadReferencesFailure, (state, { error }) => ({
    ...state,
    referencesLoading: false,
    referencesError: error,
  })),

  // Select scenario
  on(LegalSituationActions.selectScenario, (state, { scenario }) => ({
    ...state,
    selectedScenario: scenario,
  })),

  // Clear filters
  on(LegalSituationActions.clearFilters, (state) => ({
    ...state,
    currentFilter: {
      scenarioNumber: null,
      title: null,
      category: null,
      relatedLaw: null,
      page: 0,
      size: 5,
    },
    filteredScenarios: state.scenarios,
    filterError: null,
    currentPage: 0,
  })),

  // ==== Precedent ====
  on(LegalSituationActions.getPrecedent, (state) => ({
    ...state,
    precedentLoading: true,
    precedentError: null,
  })),
  on(LegalSituationActions.getPrecedentSuccess, (state, { precedents }) => ({
    ...state,
    precedents: precedents,
    precedentLoading: false,
  })),
  on(LegalSituationActions.getPrecedentFailure, (state, { error }) => ({
    ...state,
    precedentError: error,
    precedentLoading: false,
  })),

  on(LegalSituationActions.getPrecedentDetail, (state) => ({
    ...state,
    precedentLoading: true,
    precedentError: null,
  })),

  on(
    LegalSituationActions.getPrecedentDetailSuccess,
    (state, { precedent }) => ({
      ...state,
      selectedPrecedent: precedent,
      precedentLoading: false,
    }),
  ),

  on(LegalSituationActions.getPrecedentDetailFailure, (state, { error }) => ({
    ...state,
    precedentError: error,
    precedentLoading: false,
  })),

  on(LegalSituationActions.filterPrecedent, (state) => ({
    ...state,
    precedentLoading: true,
    precedentError: null,
  })),

  on(
    LegalSituationActions.filterPrecedentSuccess,
    (state, { precedents, pageInfo }) => ({
      ...state,
      precedents: precedents,
      precedentLoading: false,
      precedentPageInfo: pageInfo,
    }),
  ),

  on(LegalSituationActions.filterPrecedentFailure, (state, { error }) => ({
    ...state,
    precedentError: error,
    precedentLoading: false,
    precedents: [],
    precedentPageInfo: undefined,
  })),
  on(LegalSituationActions.getPrecedentDetail, (state) => ({
    ...state,
    precedentLoading: true,
    precedentError: null,
  })),

  on(
    LegalSituationActions.getPrecedentDetailSuccess,
    (state, { precedent }) => ({
      ...state,
      selectedPrecedent: precedent,
      precedentLoading: false,
    }),
  ),

  on(LegalSituationActions.getPrecedentDetailFailure, (state, { error }) => ({
    ...state,
    precedentError: error,
    precedentLoading: false,
  })),

  on(LegalSituationActions.getScenarioDetailSuccess, (state, { scenario }) => ({
    ...state,
    selectedScenario: scenario,
    scenarioDetailLoading: false,
  })),

  on(LegalSituationActions.getScenarioDetailFailure, (state, { error }) => ({
    ...state,
    error,
    scenarioDetailLoading: false,
  })),

  on(
    LegalSituationActions.findAndActivePrecedentSuccess,
    (state, { precedent, page }) => ({
      ...state,
      precedents: state.precedents, // list đã được cập nhật bởi filterPrecedentSuccess trước đó
      selectedPrecedent: precedent,
      activatedPrecedentId: precedent.id,
      precedentLoading: false,
    }),
  ),

  on(
    LegalSituationActions.findAndActivePrecedentFailure,
    (state, { error }) => ({
      ...state,
      precedentError: error,
      precedentLoading: false,
      activatedPrecedentId: null,
    }),
  ),

  on(
    LegalSituationActions.findAndActiveScenarioSuccess,
    (state, { scenario, page }) => ({
      ...state,
      activatedScenarioId: scenario.id,
      selectedScenario: scenario,
    }),
  ),

  on(
    LegalSituationActions.findAndActiveScenarioFailure,
    (state, { error }) => ({
      ...state,
      error,
      activatedScenarioId: null,
    }),
  ),
);
