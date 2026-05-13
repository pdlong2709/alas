package com.alas.backend.service.embedding;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class HuggingFaceEmbeddingService {

    @Value("${embedding.api.url}")
    private String apiUrl;

    @Value("${embedding.api.key}")
    private String apiKey;

    @Value("${embedding.batch.size}")
    private int batchSize;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient;

    public HuggingFaceEmbeddingService() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(30))
                .build();
    }

    public List<Double> createEmbedding(String text) {
        List<List<Double>> results = createEmbeddings(List.of(addPassagePrefix(text)));
        if (results.isEmpty()) {
            return new ArrayList<>();
        }
        return results.get(0);
    }

    public List<Double> createQueryEmbedding(String query) {
        List<List<Double>> results = createEmbeddings(List.of(addQueryPrefix(query)));
        if (results.isEmpty()) {
            return new ArrayList<>();
        }
        return results.get(0);
    }

    public List<List<Double>> createEmbeddings(List<String> texts) {
        List<List<Double>> allResults = new ArrayList<>();
        for (int i = 0; i < texts.size(); i = i + batchSize) {
            int end = i + batchSize;
            if (end > texts.size()) {
                end = texts.size();
            }

            for (int j = i; j < end; j++) {
                String text = texts.get(j);
                List<Double> embedding = callHuggingFace(text);
                if (embedding != null && embedding.size() > 0) {
                    allResults.add(embedding);
                } else {
                    allResults.add(new ArrayList<>());
                }
            }

            if (end < texts.size()) {
                try {
                    Thread.sleep(100);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        }

        return allResults;
    }

    private List<Double> callHuggingFace(String text) {
        try {
            String escapedText = escapeJson(text);
            String requestBody = "{\"inputs\": \"" + escapedText + "\"}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Accept", "application/json")
                    .timeout(Duration.ofMinutes(10))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                String responseBody = response.body();
                Object raw = objectMapper.readValue(responseBody, Object.class);

                List<Double> vector = parseResponseToVector(raw);
                if (vector != null && vector.size() > 0) {
                    return normalize(vector);
                }
                return new ArrayList<>();
            } else {
                return new ArrayList<>();
            }

        } catch (Exception e) {
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    private List<Double> parseResponseToVector(Object raw) {
        if (raw instanceof List) {
            List<?> list = (List<?>) raw;
            if (list.size() == 0) {
                return null;
            }

            Object firstElement = list.get(0);

            if (firstElement instanceof List) {
                List<?> vectorList = (List<?>) firstElement;
                return convertToListDouble(vectorList);
            } else if (firstElement instanceof Number) {
                return convertToListDouble(list);
            }
        } else if (raw instanceof Map) {
            Map<String, Object> map = (Map<String, Object>) raw;
            if (map.containsKey("embeddings")) {
                Object embeddings = map.get("embeddings");
                if (embeddings instanceof List) {
                    List<?> embList = (List<?>) embeddings;
                    if (embList.size() > 0 && embList.get(0) instanceof List) {
                        List<?> vectorList = (List<?>) embList.get(0);
                        return convertToListDouble(vectorList);
                    }
                }
            }
        }

        return null;
    }

    private List<Double> convertToListDouble(List<?> list) {
        List<Double> result = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) {
            Object value = list.get(i);
            if (value instanceof Number) {
                Number number = (Number) value;
                result.add(number.doubleValue());
            } else {
                double parsed = Double.parseDouble(value.toString());
                result.add(parsed);
            }
        }
        return result;
    }

    private String escapeJson(String text) {
        String result = text;
        result = result.replace("\\", "\\\\");
        result = result.replace("\"", "\\\"");
        result = result.replace("\n", "\\n");
        result = result.replace("\r", "\\r");
        result = result.replace("\t", "\\t");
        return result;
    }

    private String addQueryPrefix(String query) {
        return "Represent this sentence for searching relevant passages: " + query;
    }

    private String addPassagePrefix(String text) {
        return "Represent this document for retrieval: " + text;
    }

    private List<Double> normalize(List<Double> vector) {
        if (vector == null || vector.size() == 0) {
            return vector;
        }

        double sumSquare = 0.0;
        for (int i = 0; i < vector.size(); i++) {
            double value = vector.get(i);
            sumSquare = sumSquare + value * value;
        }

        double length = Math.sqrt(sumSquare);

        if (length == 0) {
            return vector;
        }

        List<Double> normalized = new ArrayList<>();
        for (int i = 0; i < vector.size(); i++) {
            double value = vector.get(i);
            normalized.add(value / length);
        }

        return normalized;
    }
}