package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.NotificationTargetType;
import com.alas.backend.common.enums.NotificationType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications",
        indexes = {
                @Index(name = "idx_notification_user", columnList = "user_id"),
                @Index(name = "idx_notification_read", columnList = "is_read")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Notification extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    //Người nhận
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    //Loại thông báo
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationType type;

    //Nội dung hiển thị
    @Column(nullable = false, columnDefinition = "TEXT")
    private String title;

    @Column(columnDefinition = "TEXT")
    private String message;

    //Deep link target
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationTargetType targetType;

    //ID của entity được trỏ tới
    @Column(nullable = false)
    private Long targetId;

    //hỗ trợ route frontend
    private String redirectUrl;

    //Trạng thái đọc
    @Column(name = "is_read", nullable = false)
    private Boolean isRead = false;

    private LocalDateTime readAt;

    @Column(nullable = false)
    private Boolean isDeleted = false;

    public void markAsRead() {
        this.isRead = true;
        this.readAt = LocalDateTime.now();
    }
}
// ALTER TABLE notifications
//MODIFY COLUMN type ENUM(
//    'SCENARIO_CREATED',
//    'SCENARIO_SUBMITTED',
//    'SCENARIO_ASSIGNED_TO_AI',
//    'SCENARIO_AI_COMPLETED',
//    'SCENARIO_CANCELLED',
//    'SCENARIO_APPROVED_DELETED',
//    'SCENARIO_REJECT_DELETED',
//    'SCENARIO_APPROVED_UNASSIGN',
//    'SCENARIO_REJECT_UNASSIGN',
//    'AI_ANSWER_READY',
//    'AI_ANSWER_FEEDBACK_RECEIVED',
//    'AI_ANSWER_BOOKMARKED',
//    'QUERY_SESSION_CLOSED',
//    'DOCUMENT_UPDATED',
//    'ARTICLE_UPDATED',
//    'PRECEDENT_UPDATED',
//    'NEW_POLICY_VERSION',
//    'SYSTEM'
//) NOT NULL;