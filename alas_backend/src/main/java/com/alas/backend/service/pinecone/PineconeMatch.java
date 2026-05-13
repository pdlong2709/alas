package com.alas.backend.service.pinecone;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class PineconeMatch {
    private String id;
    private double score;
    private Map<String, Object> metadata;
}
