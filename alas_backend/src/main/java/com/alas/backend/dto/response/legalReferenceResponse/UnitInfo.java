package com.alas.backend.dto.response.legalReferenceResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnitInfo {
    private Long id;
    private String name;
    private String title;
    private String content;
}