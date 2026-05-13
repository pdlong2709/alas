package com.alas.backend.utils;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
public class EffectiveDateUtil {
    public static boolean isEffective(LocalDate from, LocalDate to, LocalDate at) {
        if (from == null || to == null || at == null) {
            return false;
        }
        return !at.isBefore(from) && !at.isAfter(to);
    }
}
