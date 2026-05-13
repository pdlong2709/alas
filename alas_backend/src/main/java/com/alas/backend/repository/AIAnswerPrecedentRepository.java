package com.alas.backend.repository;

import com.alas.backend.model.AIAnswerPrecedent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AIAnswerPrecedentRepository extends JpaRepository<AIAnswerPrecedent, Long> {
    List<AIAnswerPrecedent> findByAiAnswer_Id(Long aiAnswerId);
}