package com.alas.backend.config.ai;

import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@RequiredArgsConstructor
public class ApiKeyManager {

    private final GeminiProperties geminiProperties;
    private List<String> apiKeys;
    private final AtomicInteger currentIndex = new AtomicInteger(0);
    private final List<ApiKeyStatus> keyStatuses = new ArrayList<>();

    @PostConstruct
    public void init() {
        this.apiKeys = geminiProperties.getApiKeys();

        if (apiKeys == null || apiKeys.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_API_KEY);
        }

        for (String key : apiKeys) {
            keyStatuses.add(new ApiKeyStatus(key));
        }
    }

    public synchronized String getNextAvailableKey() {
        checkAndResetKeys();

        int size = apiKeys.size();
        int startIndex = currentIndex.get();

        for (int i = 0; i < size; i++) {
            int index = (startIndex + i) % size;
            ApiKeyStatus status = keyStatuses.get(index);

            if (status.isAvailable()) {
                currentIndex.set((index + 1) % size);
                return status.getKey();
            }
        }
        throw new BusinessException(ErrorCode.API_KEY_LIMITED);
    }

    private void checkAndResetKeys() {
        long now = System.currentTimeMillis();
        keyStatuses.forEach(status -> {
            if (status.isRateLimited() && now >= status.getRetryAfter()) {
                status.setRateLimited(false);
                status.setRetryAfter(0);
            }
        });
    }

    private static class ApiKeyStatus {
        private final String key;
        private boolean rateLimited = false;
        private long retryAfter = 0;

        public ApiKeyStatus(String key) { this.key = key; }
        public boolean isAvailable() { return !rateLimited; }
        public String getKey() { return key; }
        public boolean isRateLimited() { return rateLimited; }
        public void setRateLimited(boolean rateLimited) { this.rateLimited = rateLimited; }
        public long getRetryAfter() { return retryAfter; }
        public void setRetryAfter(long retryAfter) { this.retryAfter = retryAfter; }
    }
}