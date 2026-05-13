package com.alas.backend.repository;

import com.alas.backend.common.enums.SessionStatus;
import com.alas.backend.model.QuerySession;
import com.alas.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuerySessionRepository extends JpaRepository<QuerySession, Long> {
    Page<QuerySession> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);

    List<QuerySession> findByUser_IdOrderByUpdatedAtDesc(Long userId);

    @Query("""
            SELECT s
            FROM QuerySession s
            WHERE (:title IS NULL OR LOWER(s.title) LIKE LOWER(CONCAT('%', :title, '%')))
            AND (:userId IS NULL OR s.user.id = :userId )
            """)
    List<QuerySession> findByUserAndTitle(Long userId, String title);

    @Query("""
       SELECT COUNT(q)
       FROM QuerySession q
       WHERE q.user.id = :userId
       """)
    Long countByUserId(Long userId);

    Optional<QuerySession> findTopByUserIdOrderByCreatedAtDesc(Long userId);
}