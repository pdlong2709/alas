package com.alas.backend.repository;

import com.alas.backend.model.LegalSection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LegalSectionRepository extends JpaRepository<LegalSection, Long> {
    List<LegalSection> findLegalSectionByChapter_Id(Long chapterId);

    LegalSection findByChapter_IdAndSectionNumber(Long chapterId, Integer sectionNumber);

    List<LegalSection> findByChapter_DocumentId(Long chapterDocumentId);
}
