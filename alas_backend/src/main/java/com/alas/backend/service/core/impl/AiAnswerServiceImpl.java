package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.Granularity;
import com.alas.backend.dto.request.aiAnswerRequest.GetAiAnswerByMessageIdRequest;
import com.alas.backend.dto.request.aiAnswerRequest.GetAiAnswerBySessionRequest;
import com.alas.backend.dto.response.aiAnswerResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiAnswerResponse.TimeSeriesResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.AiAnswerMapper;
import com.alas.backend.model.AIAnswer;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.model.QuerySession;
import com.alas.backend.model.User;
import com.alas.backend.repository.AIAnswerRepository;
import com.alas.backend.repository.QueryMessageRepository;
import com.alas.backend.repository.QuerySessionRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.AiAnswerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.time.DayOfWeek;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiAnswerServiceImpl implements AiAnswerService {
    private final AIAnswerRepository aiAnswerRepository;
    private final QueryMessageRepository queryMessageRepository;
    private final UserRepository userRepository;
    private final QuerySessionRepository querySessionRepository;
    private final AiAnswerMapper aiAnswerMapper;

    @Override
    public List<AiAnswerResponse> getAllAiAnswersBySessionId(GetAiAnswerBySessionRequest request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (request.getSessionId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
        }

        QuerySession foundSession = querySessionRepository
                .findById(request.getSessionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));

        if (!foundUser.getId().equals(foundSession.getUser().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        List<AIAnswer> aiAnswers = aiAnswerRepository.findBySession_Id(request.getSessionId());

        if (aiAnswers == null || aiAnswers.isEmpty()) {
            return new ArrayList<>();
        }

        return aiAnswerMapper.toAiAnswerResponseList(aiAnswers);
    }

    @Override
    public AiAnswerResponse getAiAnswerByMessageIdRequest(GetAiAnswerByMessageIdRequest getAiAnswerByMessageIdRequest) {
        if(getAiAnswerByMessageIdRequest.getMessageId() == null){
            throw new BusinessException(ErrorCode.EMPTY_QUERY_MESSAGE);
        }

        QueryMessage foundMessage = queryMessageRepository
                .findById(getAiAnswerByMessageIdRequest.getMessageId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_MESSAGE));

        AIAnswer foundAnswer = aiAnswerRepository
                .findByQueryMessage(foundMessage);

        if(foundAnswer == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_AI_ANSWER);
        }

        return aiAnswerMapper.toAiAnswerResponse(foundAnswer);
    }


    @Override
    public List<TimeSeriesResponse> getAverageProcessingTimeSeries(Granularity granularity) {
        ZonedDateTime now = ZonedDateTime.now();

        return switch (granularity) {
            case DAY -> buildFullSeries(
                    TimeUnitRange.hours(),
                    aiAnswerRepository.avgByHourToday(
                            startOfDay(now).toLocalDateTime(),
                            startOfNextDay(now).toLocalDateTime()
                    ),
                    Function.identity()
            );

            case WEEK -> buildFullSeries(
                    TimeUnitRange.daysOfWeek(),
                    aiAnswerRepository.avgDayOfWeek(
                            startOfWeek(now).toLocalDateTime(),
                            startOfWeek(now).plusDays(7).toLocalDateTime()
                    ),
                    Function.identity()
            );

            case MONTH -> buildFullSeries(
                    TimeUnitRange.weeksInMonth(),
                    aiAnswerRepository.avgWeekOfMonth(
                            startOfMonth(now).toLocalDateTime(),
                            startOfNextMonth(now).toLocalDateTime()
                    ),
                    timeUnit -> clamp(timeUnit, 1, 5)
            );

            case YEAR -> buildFullSeries(
                    TimeUnitRange.months(),
                    aiAnswerRepository.avgMonthOfYear(
                            startOfYear(now).toLocalDateTime(),
                            startOfNextYear(now).toLocalDateTime()
                    ),
                    Function.identity()
            );
        };
    }
    private List<TimeSeriesResponse> buildFullSeries(
            IntStream fullRange,
            List<AIAnswerRepository.TimeSeriesProjection> raw,
            Function<Integer, Integer> timeUnitNormalizer
    ) {
        Map<Integer, Double> avgByUnit = Optional.ofNullable(raw)
                .orElseGet(List::of)
                .stream()
                .filter(Objects::nonNull)
                .filter(r -> r.getTimeUnit() != null)
                .collect(Collectors.toMap(
                        r -> timeUnitNormalizer.apply(r.getTimeUnit()),
                        r -> safeDouble(r.getAvgTime()),
                        (a, b) -> b,
                        HashMap::new
                ));

        return fullRange
                .mapToObj(unit -> new TimeSeriesResponse(
                        unit,
                        avgByUnit.getOrDefault(unit, 0.0d)
                ))
                .collect(Collectors.toList());
    }

    private static double safeDouble(Double value) {
        return value == null ? 0.0d : value;
    }

    private static int clamp(Integer value, int min, int max) {
        if (value == null) return min;
        return Math.max(min, Math.min(max, value));
    }

    private static ZonedDateTime startOfDay(ZonedDateTime now) {
        return now.toLocalDate().atStartOfDay(now.getZone());
    }

    private static ZonedDateTime startOfNextDay(ZonedDateTime now) {
        return startOfDay(now).plusDays(1);
    }

    private static ZonedDateTime startOfWeek(ZonedDateTime now) {
        return now.toLocalDate().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                .atStartOfDay(now.getZone());
    }

    private static ZonedDateTime startOfMonth(ZonedDateTime now) {
        return now.toLocalDate().withDayOfMonth(1).atStartOfDay(now.getZone());
    }

    private static ZonedDateTime startOfNextMonth(ZonedDateTime now) {
        return startOfMonth(now).plusMonths(1);
    }

    private static ZonedDateTime startOfYear(ZonedDateTime now) {
        return now.toLocalDate().withDayOfYear(1).atStartOfDay(now.getZone());
    }

    private static ZonedDateTime startOfNextYear(ZonedDateTime now) {
        return startOfYear(now).plusYears(1);
    }

    private static final class TimeUnitRange {
        private TimeUnitRange() {}

        static IntStream hours() {
            return IntStream.rangeClosed(0, 23);
        }

        static IntStream daysOfWeek() {
            return IntStream.rangeClosed(1, 7);
        }

        static IntStream weeksInMonth() {
            return IntStream.rangeClosed(1, 5);
        }

        static IntStream months() {
            return IntStream.rangeClosed(1, 12);
        }
    }
}