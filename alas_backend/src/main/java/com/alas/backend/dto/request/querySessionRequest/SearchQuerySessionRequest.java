package com.alas.backend.dto.request.querySessionRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class SearchQuerySessionRequest {
    private Long userId;
    private String title;
}
