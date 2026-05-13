package com.alas.backend.dto.request.expertReviewRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAllReviewByExpert {
    private Long userId;
    private int page;
    private int size;
}
