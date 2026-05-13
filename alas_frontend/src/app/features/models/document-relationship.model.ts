export interface ReferenceUnit {
  type: string;
  id: number;
  number: string;
  title: string;
  isPoint?: boolean;
}

export interface SubRelationship {
  sourceUnits: ReferenceUnit[];
  targetUnits: ReferenceUnit[];
}

export interface UnitInfo {
  id: number;
  name: string;
  title: string;
  content: string | null;
}

export interface UnitRelation {
  relationType: string;
  targetDocument: string;
  targetUnit: string;
  effectiveDate: string;
  note: string;
}

export interface UnitWithRelations {
  unit: UnitInfo;
  relations: UnitRelation[];
}

export interface GetUnitRelationshipsRequest {
  documentId: number;
}

export interface GetUnitRelationshipsResponse {
  document: {
    id: number;
    documentCode: string;
    documentType: string;
    title: string;
    issuingBody: string;
    issueDate: string;
    effectiveDate: string;
    status: string;
  };
  chapters: UnitWithRelations[];
  sections: UnitWithRelations[];
  articles: UnitWithRelations[];
  clauses: UnitWithRelations[];
}

export interface SubRelationshipResponse {
  id: number;
  groupId: number;
  sourceUnits: ReferenceUnit[];
  targetUnits: ReferenceUnit[];
  relationshipType: string;
  effectiveDate: string;
  note: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRelationshipRequest {
  sourceDocumentId: number;
  targetDocumentId: number;
  relationshipType: string;
  effectiveDate: string;
  note: string;
  subRelationships: SubRelationship[];
}

export interface CreateSubRelationshipRequest {
  mainRelationshipId: number;
  sourceUnits: ReferenceUnit[];
  targetUnits: ReferenceUnit[];
}

export interface UpdateSubRelationshipRequest {
  mappingId: number;
  groupId: number;
  sourceUnits: ReferenceUnit[];
  targetUnits: ReferenceUnit[];
}

export interface UpdateRelationshipRequest {
  relationshipId: number;
  relationshipType: string;
  effectiveDate: string;
  note: string;
}

export interface GetAllRelationshipRequest {
  documentId: number;
}

export interface RelatedDocument {
  id: number;
  documentCode: string;
  documentType: string;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string | null;
  gazetteNumber: string | null;
  documentStatus: string;
  sourceUrl: string | null;
  chapters: any | null;
}

export interface RelationshipInfo {
  id: number;
  relationshipType: string;
  effectiveDate: string | null;
  note: string | null;
  relatedDocument: RelatedDocument;
}

export interface DocumentInfo {
  id: number;
  documentCode: string;
  documentType: string;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string | null;
  gazetteNumber: string | null;
  documentStatus: string;
  sourceUrl: string | null;
  chapters: any | null;
}

export interface DocumentHierarchyData {
  document: DocumentInfo;
  parents: RelationshipInfo[];
  children: RelationshipInfo[];
}

export interface CreateRelationshipResponse {
  id: number;
  relationshipType: string;
}

export interface UpdateRelationshipResponse {
  id: number;
}

export interface DeleteRelationshipResponse {
  message: string;
  success: boolean;
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

export enum DocumentRelationshipType {
  GUIDES      = 'GUIDES',
  AMENDS      = 'AMENDS',
  SUPPLEMENTS = 'SUPPLEMENTS',
  REPLACES    = 'REPLACES',
  INVALIDATES = 'INVALIDATES',
}

export const RelationshipTypeLabels: Record<DocumentRelationshipType, string> = {
  [DocumentRelationshipType.GUIDES]:      'Hướng dẫn',
  [DocumentRelationshipType.AMENDS]:      'Sửa đổi',
  [DocumentRelationshipType.SUPPLEMENTS]: 'Bổ sung',
  [DocumentRelationshipType.REPLACES]:    'Thay thế',
  [DocumentRelationshipType.INVALIDATES]: 'Tham chiếu',
};

export enum UnitType {
  DOCUMENT = 'DOCUMENT',
  CHAPTER  = 'CHAPTER',
  SECTION  = 'SECTION',
  ARTICLE  = 'ARTICLE',
  CLAUSE   = 'CLAUSE',
}

export const UnitTypeLabels: Record<UnitType, string> = {
  [UnitType.DOCUMENT]: 'Văn bản',
  [UnitType.CHAPTER]:  'Chương',
  [UnitType.SECTION]:  'Mục',
  [UnitType.ARTICLE]:  'Điều',
  [UnitType.CLAUSE]:   'Khoản',
};