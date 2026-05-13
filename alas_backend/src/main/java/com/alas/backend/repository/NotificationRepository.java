package com.alas.backend.repository;

import com.alas.backend.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findByUserIdAndIsDeletedFalse(Long userId, Pageable pageable);

    List<Notification> findTop5ByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(Long userId);

    Long countByUserIdAndIsDeletedFalse(Long userId);

    Long countByUserIdAndIsDeletedFalseAndIsReadFalse(Long userId);

    @Query("""
            SELECT n FROM Notification n
            WHERE n.user.id = :userId
              AND n.isDeleted = false
              AND (:isRead IS NULL OR n.isRead = :isRead)
              AND (
                    :keyword IS NULL 
                    OR LOWER(n.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(n.message) LIKE LOWER(CONCAT('%', :keyword, '%'))
                  )
              AND (:createdFrom IS NULL OR n.createdAt >= :createdFrom)
              AND (:createdTo IS NULL OR n.createdAt <= :createdTo)
            """)
    Page<Notification> filterNotifications(
            @Param("userId") Long userId,
            @Param("keyword") String keyword,
            @Param("isRead") Boolean isRead,
            @Param("createdFrom") java.time.LocalDateTime createdFrom,
            @Param("createdTo") java.time.LocalDateTime createdTo,
            Pageable pageable
    );

    List<Notification> findByUser_IdAndIsReadFalse(Long userId);
}
