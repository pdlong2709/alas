package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.OcrJobStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "ocr_parse_jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OcrParseJob extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OcrJobStatus status;

    @Column(nullable = false)
    private Integer progress = 0;

    private String fileName;

    private Integer totalPages;

    private Integer processedPages;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String resultJson;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    private LocalDateTime startedAt;

    private LocalDateTime finishedAt;
}
