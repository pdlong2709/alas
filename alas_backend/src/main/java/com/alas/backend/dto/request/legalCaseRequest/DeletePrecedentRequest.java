package com.alas.backend.dto.request.legalCaseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class DeletePrecedentRequest {
    private Long precedentId;
    private Long userId;
}
