// =========== response backend model ===========

import { PolicyStatus } from "@shared/enums/policy.enum";

export interface PrivacyPolicy {
  id: number;
  title: string;
  content: string;
  version: string;
  effectiveFrom: string;
  expiredTo: string | null;
  createdBy: string;
  updatedBy: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TermOfServiceResponse {
  id: number;
  title: string;
  content: string;
  version: string;
  effectiveFrom: string;
  expiredTo: string;
  createdBy: string;
  updatedBy: string;
  status: PolicyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyPolicyResponse {
  status: string;
}

export interface PrivacyPolicyPagingResponse {
  id: number;
  title: string;
  version: string;
  effectiveFrom: string;
  expiredTo: string;
  createdBy: string;
  updatedBy: string;
  status: PolicyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TermOfServicePagingResponse {
  id: number;
  title: string;
  version: string;
  effectiveFrom: string;
  expiredTo: string;
  createdBy: string;
  updatedBy: string;
  status: PolicyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyPolicyStatisticResponse {
  activeVersion: string;
  activeEffectiveFrom: string;
  totalPolicies: number;
  totalDraftPolicies: number;
  totalExpiredPolicies: number;
  totalDeletedPolicies: number;
}

export interface TermOfServiceStatisticResponse {
  activeVersion: string;
  activeEffectiveFrom: string;
  totalTermsOfService: number;
  totalDraftTermsOfService: number;
  totalExpiredTermsOfService: number;
  totalDeletedTermsOfService: number;
}

// =========== request backend model ===========

export interface FilterPrivacyPolicyRequest {
  title: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  policyStatus: string | null;
  version: string | null;
  createdBy: string | null;
  updatedBy: string | null;
}

export type PrivacyPolicyArray = PrivacyPolicy[];

export interface FilterPolicyAdminRequest {
  title: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  policyStatus: PolicyStatus | null;
  version: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  page: number;
  size: number;
}

// privacy policy request model
export interface CreatePrivacyPolicyRequest {
  title: string;
  content: string;
  version: string;
}

export interface DeletePrivacyPolicyRequest {
  privacyPolicyId: number;
}

export interface EditPrivacyPolicyRequest {
  privacyPolicyId: number | null;
  title: string;
  content: string;
  version: string;
}

export interface PublishPrivacyPolicyRequest {
  privacyPolicyId: number;
}

// term of service request model
export interface CreateTermOfServiceRequest {
  title: string;
  content: string;
  version: string;
}

export interface DeleteTermOfServiceRequest {
  termOfServiceId: number;
}

export interface EditTermOfServiceRequest {
  termOfServiceId: number | null;
  title: string;
  content: string;
  version: string;
}

export interface PublishTermOfServiceRequest {
  termOfServiceId: number;
}