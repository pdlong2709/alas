package com.alas.backend.dto.response.userResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ExpertBriefDetailResponse {
    private Long id;
    private String email;
    private String phone;
    private String fullName;
    private String profession;
    private String specialization;
}
