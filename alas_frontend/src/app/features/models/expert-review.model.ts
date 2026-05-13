import { ApiResponse, Page } from '@shared/models/api-response.model';

export type ReviewStatus = 'PENDING' | 'REVIEWED';
export type SimilarCaseExpertStatus = 'ACCEPTED' | 'REJECTED' | 'PENDING';

export interface SimilarCaseWithStatus {
  id: number;
  title: string;
  description: string;
  analysis: string;
  answer: string;
  relevance: string;
  type: 'SCENARIO' | 'PRECEDENT';
  reference: string;
  question?: string;  
  expertStatus?: SimilarCaseExpertStatus; 
}

export interface ActionStep {
    id: string;
    title: string;      
    description: string; 
    requiredDocs: string;  
    authority: string;    
    deadline: string;   
  }

export interface ExpertReview {
  id: number;
  aiAnswerId: number;
  expertId: number;
  expertName: string;
  expertEmail: string;
  editedSummary: string | null;
  editedLegalBasis: string | null;
  editedAnalysis: string | null;
  editedConclusion: string | null;
  editedSimilarCases: SimilarCaseWithStatus[] | null;
  editedActionSteps: string | null;
  editedNote: string | null;
  comment: string | null;
  status: ReviewStatus;
  reviewedAt: string | null;
  createdAt: string;
  question?: string;  
}

export interface ExpertReviewDetail extends ExpertReview {}

export interface ExpertReviewStatistics {
  totalReviews: number;
  pendingCount: number;
  reviewedCount: number;
}

export interface FilterRequest {
  expertId: number;
  status?: ReviewStatus;
  fromDate?: string;
  toDate?: string;
  page: number;
  size: number;
}

export interface UpdateExpertReviewRequest {
  userId: number;
  expertReviewId: number;
  editedSummary: string | null;
  editedLegalBasis: string | null;
  editedAnalysis: string | null;
  editedConclusion: string | null;
  acceptedSimilarCaseIds: number[];
  rejectedSimilarCaseIds: number[];
  editedActionSteps: string | null;
  editedNote: string | null;
  comment: string | null;
  status: ReviewStatus;
}

export type ExpertReviewPageResponse = ApiResponse<Page<ExpertReview>>;
export type ExpertReviewStatisticsResponse = ApiResponse<ExpertReviewStatistics>;
export type ExpertReviewDetailResponse = ApiResponse<ExpertReviewDetail>;
export type UpdateExpertReviewResponse = ApiResponse<ExpertReviewDetail>;