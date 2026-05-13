export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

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
  category: string;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
}

export interface RelatedLaw {
  type: string;
  referenceId: number;
  displayText: string;
}

export interface Category {
  code: string;
  name: string;
}

export interface ScenarioReference {
  type: string;
  referenceId: number;
  displayText: string;
}

export interface FilterScenarioRequest {
  scenarioNumber?: string;
  title?: string;
  relatedLaw?: string;
  category?: string;
  scenarioStatus?: string;
  userId?: number;
}