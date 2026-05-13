package com.alas.backend.service.gemini;

import com.alas.backend.config.ai.ApiKeyManager;
import com.alas.backend.config.ai.GeminiProperties;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiChatService {

    private final RestTemplate restTemplate;
    private final ApiKeyManager apiKeyManager;
    private final GeminiProperties geminiProperties;
    private final ObjectMapper objectMapper;

    public String ask(String prompt) {
        return askWithRetry(prompt, 0);
    }

    private String askWithRetry(String prompt, int retryCount) {
        if (retryCount >= geminiProperties.getKeyManagement().getMaxRetries()) {
            throw new BusinessException(ErrorCode.MAX_RETRY_GEMINI);
        }

        String apiKey = apiKeyManager.getNextAvailableKey();
        String url = geminiProperties.getUrl();

        Map<String, Object> body = Map.of(
                "model", geminiProperties.getModel(),
                "messages", List.of(Map.of("role", "user", "content", prompt)),
                "response_format", Map.of("type", "json_object")
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);
        headers.set("HTTP-Referer", geminiProperties.getReferer());
        headers.set("X-Title", geminiProperties.getTitle());

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            if (root.has("choices") && root.get("choices").isArray() && root.get("choices").size() > 0) {
                return root.get("choices").get(0).get("message").get("content").asText();
            } else {
                throw new BusinessException(ErrorCode.EMPTY_RESPONSE_GEMINI);
            }

        } catch (HttpClientErrorException e) {
            return askWithRetry(prompt, retryCount + 1);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.ERROR_GEMINI);
        }
    }

}