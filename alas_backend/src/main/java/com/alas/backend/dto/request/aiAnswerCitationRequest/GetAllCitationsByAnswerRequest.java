package com.alas.backend.dto.request.aiAnswerCitationRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAllCitationsByAnswerRequest {
    private Long aiAnswerId;
}
