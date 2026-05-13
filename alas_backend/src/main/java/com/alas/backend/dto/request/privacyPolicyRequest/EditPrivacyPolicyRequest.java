package com.alas.backend.dto.request.privacyPolicyRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditPrivacyPolicyRequest {
    private Long privacyPolicyId;
    private String title;
    private String content;
    private String version;
}
