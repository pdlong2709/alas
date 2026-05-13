package com.alas.backend.utils;

import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import java.time.LocalDate;
import static com.alas.backend.utils.EffectiveDateUtil.isEffective;

public class LegalEffectivenessFilter {

    public static LawByStatusResponse.DocumentInfo filter(
            LawByStatusResponse.DocumentInfo doc,
            LocalDate date) {

        doc.setChapters(
                doc.getChapters().stream()
                        .map(ch -> filterChapter(ch, date))
                        .toList()
        );
        return doc;
    }

    private static LawByStatusResponse.ChapterInfo filterChapter(
            LawByStatusResponse.ChapterInfo ch,
            LocalDate date) {

        ch.setSections(
                ch.getSections().stream()
                        .map(sec -> filterSection(sec, date))
                        .toList()
        );
        return ch;
    }

    private static LawByStatusResponse.SectionInfo filterSection(
            LawByStatusResponse.SectionInfo sec,
            LocalDate date) {

        sec.setArticles(
                sec.getArticles().stream()
                        .map(art -> filterArticle(art, date))
                        .toList()
        );
        return sec;
    }

    private static LawByStatusResponse.ArticleInfo filterArticle(
            LawByStatusResponse.ArticleInfo art,
            LocalDate date) {

        art.setClauses(
                art.getClauses().stream()
                        .filter(cl -> isEffective(
                                cl.getEffectiveFrom(),
                                cl.getEffectiveTo(),
                                date))
                        .toList()
        );
        return art;
    }
}

