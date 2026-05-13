package com.alas.backend.repository;

import com.alas.backend.model.AIAnswerScenario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AIAnswerScenarioRepository extends JpaRepository<AIAnswerScenario, Long> {
    List<AIAnswerScenario> findByAiAnswer_Id(Long aiAnswerId);
}