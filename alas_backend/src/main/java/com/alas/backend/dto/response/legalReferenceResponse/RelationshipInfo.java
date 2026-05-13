package com.alas.backend.dto.response.legalReferenceResponse;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RelationshipInfo {
    private Long id;
    private String relationshipType;
    private LocalDate effectiveDate;
    private String note;
    private LawByStatusResponse.DocumentInfo relatedDocument;
}