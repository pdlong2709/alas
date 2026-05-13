export enum ScenarioReferenceType {
    DOCUMENT = 'DOCUMENT',  // văn bản
    CHAPTER = 'CHAPTER',    // chương
    SECTION = 'SECTION',    // mục
    ARTICLE = 'ARTICLE',    // điều
    CLAUSE = 'CLAUSE'       // khoản
}

export enum ScenarioStatus {
    VALID = 'VALID',
    INVALID = 'INVALID',
    DRAFT = 'DRAFT',
    PENDING = 'PENDING',
    DELETED = 'DELETED',
    PENDING_DELETE = 'PENDING_DELETE',
    PENDING_UNASSIGN = 'PENDING_UNASSIGN'
}

export enum LegalCategory {
    LAO_DONG = 'LAO_DONG',
    HINH_SU = 'HINH_SU',
    DAN_SU = 'DAN_SU'
}

export const LegalCategoryLabel: Record<LegalCategory, string> = {
    [LegalCategory.LAO_DONG]: 'Lao động',
    [LegalCategory.HINH_SU]: 'Hình sự',
    [LegalCategory.DAN_SU]: 'Dân sự'
};