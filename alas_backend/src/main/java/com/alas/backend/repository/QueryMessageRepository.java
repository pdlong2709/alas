package com.alas.backend.repository;

import com.alas.backend.common.enums.MessageSender;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.model.QuerySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface QueryMessageRepository extends JpaRepository<QueryMessage, Long> {
    List<QueryMessage> findBySession_IdOrderByCreatedAtAsc(Long sessionId);

    List<QueryMessage> findBySession_Id(Long sessionId);

    void deleteBySession_Id(Long sessionId);

    QueryMessage findTopBySession_IdAndCreatedAtLessThanOrderByCreatedAtDesc(Long sessionId, LocalDateTime createdAtIsLessThan);

    @Query("SELECT q FROM QueryMessage q WHERE q.syncedToPinecone = false AND q.sender = :sender")
    List<QueryMessage> findMessagesNotSyncedToPinecone(@Param("sender") MessageSender sender);

    long countBySessionId(Long sessionId);

    QueryMessage findByAiAnswer_Id(Long aiAnswerId);
}