package com.alas.backend.dto.request.expertReviewRequest;

import com.alas.backend.common.enums.ReviewStatus;
import lombok.Data;

import java.util.List;

@Data
public class UpdateExpertReviewRequest {
    private Long userId;
    private Long expertReviewId;

    // Các section text - chuyên gia có thể chỉnh sửa
    private String editedSummary;
    private String editedLegalBasis;
    private String editedAnalysis;
    private String editedConclusion;

    // SimilarCases KHÔNG cho chỉnh sửa nội dung - chỉ accept/reject
    // Backend sẽ đọc editedSimilarCases hiện tại từ DB và update trạng thái
    private List<Integer> acceptedSimilarCaseIds;  // List ID của các case được chấp nhận
    private List<Integer> rejectedSimilarCaseIds;  // List ID của các case bị từ chối

    private String editedActionSteps;
    private String editedNote;
    private String comment;
    private ReviewStatus status;
    private Boolean isFinalVersion;
}