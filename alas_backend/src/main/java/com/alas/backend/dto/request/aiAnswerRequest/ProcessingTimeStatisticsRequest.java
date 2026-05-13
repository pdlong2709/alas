package com.alas.backend.dto.request.aiAnswerRequest;

import com.alas.backend.common.enums.Granularity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ProcessingTimeStatisticsRequest {
    private Granularity granularity;
}