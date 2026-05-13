package com.alas.backend.repository;

import com.alas.backend.common.enums.AIAnswerStatus;
import com.alas.backend.common.enums.ScenarioStatus;
import com.alas.backend.model.AIAnswer;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.model.QuerySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface AIAnswerRepository extends JpaRepository<AIAnswer, Long> {
    List<AIAnswer> findBySession_Id(Long sessionId);

    @Query("SELECT a FROM AIAnswer a WHERE a.syncedToPinecone = false AND a.status = :status")
    List<AIAnswer> findAnswersNotSyncedToPinecone(@Param("status") AIAnswerStatus status);

    void deleteByQueryMessage_Id(Long queryMessageId);

    AIAnswer findByQueryMessage(QueryMessage queryMessage);

    AIAnswer findByQueryMessage_Id(Long queryMessageId);

    @Query(value = """
                SELECT 
                    HOUR(created_at) AS timeUnit,
                    AVG(IFNULL(processing_time, 0)) AS avgTime
                FROM ai_answers
                WHERE created_at >= :start
                  AND created_at < :end
                GROUP BY HOUR(created_at)
                ORDER BY 1
            """, nativeQuery = true)
    List<TimeSeriesProjection> avgByHourToday(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query(value = """
                SELECT 
                    CASE 
                        WHEN DAYOFWEEK(created_at) = 1 THEN 7
                        ELSE DAYOFWEEK(created_at) - 1
                    END AS timeUnit,
                    AVG(IFNULL(processing_time, 0)) AS avgTime
                FROM ai_answers
                WHERE created_at >= :start
                  AND created_at < :end
                GROUP BY 
                    CASE 
                        WHEN DAYOFWEEK(created_at) = 1 THEN 7
                        ELSE DAYOFWEEK(created_at) - 1
                    END
                ORDER BY 1
            """, nativeQuery = true)
    List<TimeSeriesProjection> avgDayOfWeek(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query(value = """
                SELECT 
                    FLOOR((DAY(created_at) - 1) / 7) + 1 AS timeUnit,
                    AVG(IFNULL(processing_time, 0)) AS avgTime
                FROM ai_answers
                WHERE created_at >= :start
                  AND created_at < :end
                GROUP BY FLOOR((DAY(created_at) - 1) / 7) + 1
                ORDER BY 1
            """, nativeQuery = true)
    List<TimeSeriesProjection> avgWeekOfMonth(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query(value = """
                SELECT 
                    MONTH(created_at) AS timeUnit,
                    AVG(IFNULL(processing_time, 0)) AS avgTime
                FROM ai_answers
                WHERE created_at >= :start
                  AND created_at < :end
                GROUP BY MONTH(created_at)
                ORDER BY 1
            """, nativeQuery = true)
    List<TimeSeriesProjection> avgMonthOfYear(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    // ================= PROJECTION =================

    interface TimeSeriesProjection {
        Integer getTimeUnit();

        Double getAvgTime();
    }

    @Query("""
                SELECT DISTINCT a
                FROM AIAnswer a
                JOIN a.answerScenarios s
                WHERE s.scenario.id = :scenarioId
            """)
    List<AIAnswer> findByScenarioId(@Param("scenarioId") Long scenarioId);

}