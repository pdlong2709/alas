package com.alas.backend.repository;

import com.alas.backend.model.OcrParseJob;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OcrParseJobRepository extends JpaRepository<OcrParseJob, Long> {
    Optional<OcrParseJob> findByIdAndUserId(Long id, Long userId);
}
