package com.alas.backend.common.enums;

public enum LegalCategory {
    LAO_DONG("LAO ĐỘNG");

    private final String displayName;

    LegalCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
