package com.alas.backend.dto.request.lawRequest;

import com.alas.backend.common.enums.DocumentElementType;
import lombok.AllArgsConstructor;
import lombok.Data;

@AllArgsConstructor
@Data
public class DocumentElement {
    private DocumentElementType type;
    private String content;
}
