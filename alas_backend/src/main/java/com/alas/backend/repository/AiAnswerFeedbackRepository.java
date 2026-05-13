package com.alas.backend.repository;

import com.alas.backend.model.AIAnswerFeedback;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AiAnswerFeedbackRepository extends JpaRepository<AIAnswerFeedback, Long> {
    void deleteByQueryMessage_Id(Long queryMessageId);
}
