package com.alas.backend.config.ai;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "gemini")
public class GeminiProperties {

    private List<String> apiKeys;
    private String url;
    private String model;
    private String referer;
    private String title;
    private KeyManagement keyManagement = new KeyManagement();

    @Data
    public static class KeyManagement {
        private int maxRetries = 3;
        private long retryDelayMs = 1000;
        private long checkIntervalMs = 60000;
    }
}