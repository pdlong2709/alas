package com.alas.backend.utils;

import org.springframework.util.StringUtils;

public class Validator {
    public static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    public static boolean isValid(String str) {
        return StringUtils.hasText(str);
    }
}
