// export enum ScenarioReferenceType {
//   LAW = 'LAW',
//   DECREE = 'DECREE',
//   CIRCULAR = 'CIRCULAR',
//   RESOLUTION = 'RESOLUTION',
// }

import { LegalCategory, ScenarioStatus } from "@shared/enums/legal-scenario.enum";
import { ScenarioReferenceResponse } from "./legal-reference.model";
import { ExpertBriefDetailResponse } from "./user.model";


// =========== response backend model ===========

export interface LegalScenario {
  id: number;
  scenarioNumber: string;
  title: string;
  summary: string;
  situationDescription: string;
  legalQuestion: string;
  legalAnalysis: string;
  answer: string;
  relatedLaws: RelatedLaw[];
  category: LegalCategory;
  scenarioStatus: ScenarioStatus;
  assignedToAi: boolean;
  reasonForCancelling: string | null;
  rejectReason: string | null;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
}

export interface RelatedLaw {
  type: string;
  scenarioId: number;
  documentId: number;
  chapterId: number;
  sectionId: number;
  articleId: number;
  clauseId: number | null;
  displayText: string;
}

// LegalCategoryResponse
export interface LegalCategoryResponse {
  code: string;
  name: string;
}

export interface CreateEditSubmitScenarioResponse {
  id: number;
  answer: string;
  legalCategory: LegalCategory;
  legalAnalysis: string;
  legalQuestion: string;
  scenarioNumber: string;
  situationDescription: string;
  summary: string;
  title: string;
  userId: number;
  expertName: string;
  scenarioStatus: ScenarioStatus;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
}

export interface CountScenarioByStatusResponse {
  scenarioStatus: ScenarioStatus;
  quantity: number;
}

// =========== request backend model =============

export interface DetailScenarioRequest {
  id: number;
}

export interface FilterScenarioRequest {
  userId?: number | null;
  scenarioNumber?: string | null;
  title?: string | null;
  relatedLaw?: string | null;
  category?: string | null;
  scenarioStatus?: string | null;
  page: number;
  size: number;
  isManagementView?: boolean;
}

export interface CreateScenarioRequest {
  answer: string;
  legalCategory: LegalCategory;
  legalAnalysis: string;
  legalQuestion: string;
  situationDescription: string;
  summary: string;
  title: string;
  userId: number;
}

export interface EditScenarioRequest extends CreateScenarioRequest {
  scenarioId: number;
  userId: number;
}

export interface SubmitScenarioRequest {
  scenarioId: number;
  userId: number;
}

export interface LegalScenarioByUserRequest {
  id: number;
  page: number;
  size: number;
}

export interface DeleteScenarioRequest {
  scenarioId: number;
  userId: number;
  reasonForDeleting: string;
}

export interface CountScenarioByStatusRequest {
  userId: number;
}

export interface AssignScenarioToAIRequest {
  userId: number;
  scenarioId: number;
}

export interface UnAssignScenarioToAIRequest {
  userId: number;
  scenarioId: number;
  reasonForCancelling: string;
}

// ========== Admin request backend model ===========

export interface RejectScenarioRequest {
  scenarioId: number;
  reason: string;
}

export interface ApproveScenarioRequest {
  scenarioId: number;
}

export interface HandleRequestDeleteScenarioRequest {
  scenarioId: number;
  handleActionType: 'APPROVE' | 'REJECT';
}

export interface HandleRequestUnassignScenarioRequest {
  scenarioId: number;
  handleActionType: 'APPROVE' | 'REJECT';
}

// ========== Admin response backend model ===========
export interface AdminLegalScenarioResponse {
  id: number;
  scenarioNumber: string;
  title: string;
  summary: string;
  situationDescription: string;
  legalQuestion: string;
  legalAnalysis: string;
  answer: string;
  relatedLaws: ScenarioReferenceResponse[];
  category: LegalCategory;
  scenarioStatus: ScenarioStatus;
  assignedToAi: boolean;
  reasonForCancelling: string;
  rejectReason: string;
  reasonForDeleting: string;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
  owner: ExpertBriefDetailResponse;
}