import { PrecedentStatus } from "@shared/enums/precedent.enum";

export enum CourtLevel {
    DISTRICT = "DISTRICT",      // Tòa án cấp huyện
    PROVINCIAL = "PROVINCIAL",  // Tòa án cấp tỉnh
    SUPREME = "SUPREME"         // Tòa án cấp cao nhất
}

// =========== Response Models ===========
export interface PrecedentResponse {
    id: number;
    precedentNumber: string;
    title: string;
    summary: string;
    content: string;
    legalProvisions: string;
    keywords: string;
    caseReference: string;
    courtLevel: CourtLevel;
    approvalDate: string;
    announcementDate: string;
    announcementNumber: string;
    contentPosition: string;
    legalAnalysis: string;
    judgmentContent: string;
    precedentStatus: PrecedentStatus;
}

export interface PrecedentFilterResponse {
    id: number;
    precedentNumber: string;
    title: string;
    keywords: string;
    caseReference: string;
    courtLevel: CourtLevel;
    approvalDate: string;
    announcementDate: string;
    announcementNumber: string;
    precedentStatus: PrecedentStatus;
}

export interface PrecedentStatisticResponse {
    totalPrecedents: number;
    totalDraftPrecedents: number;
    totalInvalidPrecedents: number;
    totalDeletedPrecedents: number;
    totalValidPrecedents: number;
    totalDistrictPrecedents: number;
    totalProvincialPrecedents: number;
    totalSupremePrecedents: number;
}

// =========== Request Models ===========

export interface FilterPrecedentRequest {
    precedentNumber?: string;
    title?: string;
    courtLevel?: CourtLevel;
    approvalDateFrom?: string;
    approvalDateTo?: string;
    announcementDateFrom?: string;
    announcementDateTo?: string;
    announcementNumber?: string;
    page: number;
    size: number;
}

export interface FilterPrecedentAdminRequest {
    searchTerm: string | null;
    courtLevel: CourtLevel | null;
    approvalDateFrom: string | null;
    approvalDateTo: string | null;
    announcementDateFrom: string | null;
    announcementDateTo: string | null;
    page: number;
    size: number;
}

export interface CreatePrecedentRequest {
    userId: number | null;
    precedentNumber: string;
    title: string;
    summary: string;
    content: string;
    legalProvisions: string;
    keywords: string;
    caseReference: string;
    courtLevel: CourtLevel;
    approvalDate: string;
    announcementDate: string;
    announcementNumber: string;
    contentPosition: string;
    legalAnalysis: string;
    judgmentContent: string;
}

export interface EditPrecedentRequest {
    userId: number | null;
    id: number;
    precedentNumber: string;
    title: string;
    summary: string;
    content: string;
    legalProvisions: string;
    keywords: string;
    caseReference: string;
    courtLevel: CourtLevel;
    approvalDate: string;
    announcementDate: string;
    announcementNumber: string;
    contentPosition: string;
    legalAnalysis: string;
    judgmentContent: string;
}

export interface DeletePrecedentRequest {
    userId: number | null;
    precedentId: number;
}

export interface PublishPrecedentRequest {
    userId: number | null;
    precedentId: number;
}