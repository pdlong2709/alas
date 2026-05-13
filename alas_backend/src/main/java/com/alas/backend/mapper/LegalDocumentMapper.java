package com.alas.backend.mapper;

import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.LegalDocumentResponse;
import com.alas.backend.model.*;
import org.springframework.data.domain.Page;

import java.util.Comparator;
import java.util.List;

public class LegalDocumentMapper {

    public static LawByStatusResponse.DocumentInfo toDocumentInfo(LegalDocument doc) {
        LawByStatusResponse.DocumentInfo dto = new LawByStatusResponse.DocumentInfo();
        dto.setId(doc.getId());
        dto.setDocumentCode(doc.getDocumentCode());
        dto.setDocumentType(doc.getDocumentType());
        dto.setTitle(doc.getTitle());
        dto.setIssuingBody(doc.getIssuingBody());
        dto.setIssueDate(doc.getIssueDate());
        dto.setEffectiveDate(doc.getEffectiveDate());
        dto.setExpireDate(doc.getExpireDate());
        dto.setGazetteNumber(doc.getGazetteNumber());
        dto.setDocumentStatus(doc.getStatus());
        dto.setSourceUrl(doc.getSourceUrl());
        dto.setChapters(doc.getChapters() == null ? List.of() :
                doc.getChapters().stream()
                        .sorted(Comparator.comparing(LegalChapter::getOrderIndex))
                        .map(LegalDocumentMapper::toChapterInfo)
                        .toList());
        return dto;
    }

    public static LegalDocumentResponse  toLegalDocumentResponse(LegalDocument doc) {
        LegalDocumentResponse dto = new LegalDocumentResponse();
        dto.setId(doc.getId());
        dto.setDocumentCode(doc.getDocumentCode());
        dto.setDocumentType(doc.getDocumentType());
        dto.setTitle(doc.getTitle());
        dto.setIssuingBody(doc.getIssuingBody());
        dto.setIssueDate(doc.getIssueDate());
        dto.setEffectiveDate(doc.getEffectiveDate());
        dto.setExpireDate(doc.getExpireDate());
        dto.setGazetteNumber(doc.getGazetteNumber());
        dto.setDocumentStatus(doc.getStatus());
        dto.setSourceUrl(doc.getSourceUrl());
        return dto;
    }

    public static Page<LegalDocumentResponse> toPageLegalDocumentResponse(Page<LegalDocument> page) {
        return page.map(LegalDocumentMapper::toLegalDocumentResponse);
    }

    public static List<LegalDocumentResponse> toLegalDocumentResponseList(List<LegalDocument> docs) {
        return docs.stream()
                .map(LegalDocumentMapper::toLegalDocumentResponse)
                .toList();
    }

    public static LawByStatusResponse.ChapterInfo toChapterInfo(LegalChapter ch) {
        LawByStatusResponse.ChapterInfo dto = new LawByStatusResponse.ChapterInfo();
        dto.setId(ch.getId());
        dto.setChapterNumber(ch.getChapterNumber());
        dto.setTitle(ch.getTitle());
        dto.setSummary(ch.getSummary());
        dto.setEffectiveFrom(ch.getEffectiveFrom());
        dto.setEffectiveTo(ch.getEffectiveTo());
        dto.setSections(ch.getSections() == null ? List.of() :
                ch.getSections().stream()
                        .sorted(Comparator.comparing(LegalSection::getOrderIndex))
                        .map(LegalDocumentMapper::toSectionInfo)
                        .toList());
        dto.setOrderIndex(ch.getOrderIndex());
        return dto;
    }

    public static LawByStatusResponse.SectionInfo toSectionInfo(LegalSection sec) {
        LawByStatusResponse.SectionInfo dto = new LawByStatusResponse.SectionInfo();
        dto.setId(sec.getId());
        dto.setSectionNumber(sec.getSectionNumber());
        dto.setTitle(sec.getTitle());
        dto.setEffectiveFrom(sec.getEffectiveFrom());
        dto.setEffectiveTo(sec.getEffectiveTo());
        dto.setArticles(sec.getArticles() == null ?
                List.of() : sec.getArticles().stream()
                .sorted(Comparator.comparing(LegalArticle::getOrderIndex))
                .map(LegalDocumentMapper::toArticleInfo)
                .toList());
        dto.setOrderIndex(sec.getOrderIndex());

        return dto;
    }

    public static LawByStatusResponse.ArticleInfo toArticleInfo(LegalArticle art) {
        LawByStatusResponse.ArticleInfo dto = new LawByStatusResponse.ArticleInfo();
        dto.setId(art.getId());
        dto.setArticleNumber(art.getArticleNumber());
        dto.setTitle(art.getTitle());
        dto.setContent(art.getContent());
        dto.setEffectiveFrom(art.getEffectiveFrom());
        dto.setEffectiveTo(art.getEffectiveTo());
        dto.setClauses(art.getClauses() == null ?
                List.of() : art.getClauses().stream()
                .sorted(Comparator.comparing(LegalClause::getOrderIndex))
                .map(LegalDocumentMapper::toClauseInfo)
                .toList());
        dto.setOrderIndex(art.getOrderIndex());
        return dto;
    }

    public static LawByStatusResponse.ClauseInfo toClauseInfo(LegalClause cl) {
        LawByStatusResponse.ClauseInfo dto = new LawByStatusResponse.ClauseInfo();
        dto.setId(cl.getId());
        dto.setClauseNumber(cl.getClauseNumber());
        dto.setContent(cl.getContent());
        dto.setEffectiveFrom(cl.getEffectiveFrom());
        dto.setEffectiveTo(cl.getEffectiveTo());
        dto.setOrderIndex(cl.getOrderIndex());
        return dto;
    }



}

