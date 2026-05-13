export interface TermOfService {
  id: number;
  title: string;
  content: string;
  version: string;
  effectiveFrom: string;
  expiredTo: string | null;
  createdBy: string;
  updatedBy: string;
  status: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FilterTermOfServiceRequest {
  title: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  policyStatus: string | null;
  version: string | null;
  createdBy: string | null;
  updatedBy: string | null;
}