package com.alas.backend.common.enums;

public enum ScenarioStatus {
    VALID,
    DELETED,
    INVALID,
    DRAFT,
    PENDING,
    PENDING_DELETE,
    PENDING_UNASSIGN;
}
// alter table legal_scenarios
// modify column scenario_status ENUM('VALID',
//    'DELETED',
//    'INVALID',
//    'DRAFT',
//    'PENDING',
//    'PENDING_DELETE',
//    'PENDING_UNASSIGN')
