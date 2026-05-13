package com.alas.backend.mapper;

import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.legalReferenceResponse.RelationshipInfo;
import com.alas.backend.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class LegalReferenceMapper {

    public LawByStatusResponse.DocumentInfo toDocumentInfo(LegalDocument document) {
        if (document == null) return null;

        return LawByStatusResponse.DocumentInfo.builder()
                .id(document.getId())
                .documentCode(document.getDocumentCode())
                .documentType(document.getDocumentType() != null ? document.getDocumentType() : null)
                .title(document.getTitle())
                .issuingBody(document.getIssuingBody())
                .issueDate(document.getIssueDate())
                .effectiveDate(document.getEffectiveDate())
                .documentStatus(document.getStatus() != null ? document.getStatus() : null)
                .build();
    }

    public LawByStatusResponse.DocumentInfo toRelatedDocumentInfo(LegalDocument document) {
        if (document == null) return null;

        return LawByStatusResponse.DocumentInfo.builder()
                .id(document.getId())
                .documentCode(document.getDocumentCode())
                .documentType(document.getDocumentType() != null ? document.getDocumentType() : null)
                .title(document.getTitle())
                .issuingBody(document.getIssuingBody())
                .issueDate(document.getIssueDate())
                .effectiveDate(document.getEffectiveDate())
                .documentStatus(document.getStatus() != null ? document.getStatus() : null)
                .build();
    }

    public RelationshipInfo toRelationshipInfo(LegalReferenceMapping mapping,
                                               LegalDocument relatedDocument,
                                               String relationshipType) {
        if (mapping == null) return null;

        return RelationshipInfo.builder()
                .id(mapping.getId())
                .relationshipType(relationshipType != null ? relationshipType :
                        (mapping.getRelationshipType() != null ? mapping.getRelationshipType().name() : null))
                .effectiveDate(mapping.getEffectiveDate())
                .note(mapping.getNote())
                .relatedDocument(toRelatedDocumentInfo(relatedDocument))
                .build();
    }
}
