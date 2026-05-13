package com.alas.backend.repository;

import com.alas.backend.model.LegalChapter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LegalChapterRepository extends JpaRepository<LegalChapter, Long> {
    List<LegalChapter> findByDocument_Id(Long documentId);

    LegalChapter findByChapterNumber(Integer chapterNumber);

    LegalChapter findByDocument_IdAndChapterNumber(Long documentId, Integer chapterNumber);

    List<LegalChapter> findByDocumentId(Long documentId);
}
