export interface ProcessingTimeStatisticsRequest {
    granularity: String;
}

export interface TimeSeriesResponse {
    timeUnit: String;
    avgTime: number;
}