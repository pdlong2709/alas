package com.alas.backend.dto.response.aiAnswerResponse;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class TimeSeriesResponse {
    private Integer timeUnit;
    private Double avgTime;
}
