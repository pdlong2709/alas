package com.alas.backend.dto.request.termOfServiceRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditTermOfServiceRequest {
    private Long termOfServiceId;
    private String title;
    private String content;
    private String version;
}
