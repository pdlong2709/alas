package com.alas.backend.dto.request.privacyPolicyRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreatePrivacyPolicyRequest {
    private String title;
    private String content;
    private String version;
}
