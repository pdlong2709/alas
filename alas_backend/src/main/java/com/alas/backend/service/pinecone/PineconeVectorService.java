package com.alas.backend.service.pinecone;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpStatusCodeException;

import java.util.*;

@Service
@RequiredArgsConstructor
public class PineconeVectorService {

    @Value("${pinecone.api-key}")
    private String apiKey;

    @Value("${pinecone.host}")
    private String host;

    private final RestTemplate restTemplate = new RestTemplate();

    public void upsertBatch(String namespace, List<Map<String, Object>> vectors) {
        if (vectors == null || vectors.isEmpty()) {
            return;
        }

        try {
            HttpHeaders headers = buildHeaders();
            Map<String, Object> body = Map.of(
                    "vectors", vectors,
                    "namespace", namespace
            );
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            restTemplate.postForEntity(host + "/vectors/upsert", request, Map.class);
        } catch (HttpStatusCodeException e) {
            e.printStackTrace();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void upsert(String namespace, String id, List<Double> vector, Map<String, Object> metadata) {
        try {
            HttpHeaders headers = buildHeaders();

            Map<String, Object> vectorData = new HashMap<>();
            vectorData.put("id", id);
            vectorData.put("values", vector);
            if (metadata != null) {
                vectorData.put("metadata", metadata);
            }

            Map<String, Object> body = Map.of(
                    "vectors", List.of(vectorData),
                    "namespace", namespace
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            restTemplate.postForEntity(host + "/vectors/upsert", request, Map.class);

        } catch (HttpStatusCodeException e) {

        } catch (Exception e) {

        }
    }

    public void deleteVector(String namespace, String id) {
        try {
            HttpHeaders headers = buildHeaders();

            Map<String, Object> body = Map.of(
                    "ids", List.of(id),
                    "namespace", namespace
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            restTemplate.postForEntity(host + "/vectors/delete", request, Map.class);


        } catch (HttpStatusCodeException e) {
        } catch (Exception e) {
        }
    }

    public void deleteVectors(String namespace, List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }

        try {
            HttpHeaders headers = buildHeaders();

            Map<String, Object> body = Map.of(
                    "ids", ids,
                    "namespace", namespace
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            restTemplate.postForEntity(host + "/vectors/delete", request, Map.class);


        } catch (HttpStatusCodeException e) {
        } catch (Exception e) {
        }
    }

    public List<PineconeMatch> query(String namespace, List<Double> queryVector, int topK) {
        try {
            HttpHeaders headers = buildHeaders();

            Map<String, Object> body = Map.of(
                    "vector", queryVector,
                    "topK", topK,
                    "namespace", namespace,
                    "includeMetadata", true
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(host + "/query", request, Map.class);

            List<Map<String, Object>> matches = (List<Map<String, Object>>) response.getBody().get("matches");

            if (matches == null) {
                return List.of();
            }

            List<PineconeMatch> result = new ArrayList<>();
            for (Map<String, Object> match : matches) {
                String id = (String) match.get("id");
                double score = ((Number) match.get("score")).doubleValue();
                Map<String, Object> metadata = (Map<String, Object>) match.get("metadata");
                result.add(new PineconeMatch(id, score, metadata));
            }
            return result;

        } catch (HttpStatusCodeException e) {
            return List.of();
        } catch (Exception e) {
            return List.of();
        }
    }

    private HttpHeaders buildHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Api-Key", apiKey);
        return headers;
    }
}