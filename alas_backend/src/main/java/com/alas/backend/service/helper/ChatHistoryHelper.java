package com.alas.backend.service.helper;

import com.alas.backend.common.enums.MessageSender;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.repository.QueryMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ChatHistoryHelper {

    private final QueryMessageRepository messageRepository;

    @Value("${ai.chat.max-history-pairs:3}")
    private int maxHistoryPairs;

    public List<QueryMessage> getRecentHistory(Long sessionId) {
        List<QueryMessage> allMessages = messageRepository.findBySession_IdOrderByCreatedAtAsc(sessionId);

        int maxMessages = maxHistoryPairs * 2;

        if (allMessages.size() <= maxMessages) {
            return allMessages;
        }

        int startIndex = allMessages.size() - maxMessages;
        return allMessages.subList(startIndex, allMessages.size());
    }

    public List<QueryMessage> getHistoryBeforeMessage(Long sessionId, Long beforeMessageId) {
        List<QueryMessage> allMessages = messageRepository.findBySession_IdOrderByCreatedAtAsc(sessionId);

        List<QueryMessage> historyBeforeMessage = new ArrayList<>();
        for (QueryMessage message : allMessages) {
            if (message.getId().equals(beforeMessageId)) {
                break;
            }
            historyBeforeMessage.add(message);
        }

        int maxMessages = maxHistoryPairs * 2;
        if (historyBeforeMessage.size() <= maxMessages) {
            return historyBeforeMessage;
        }

        int startIndex = historyBeforeMessage.size() - maxMessages;
        return historyBeforeMessage.subList(startIndex, historyBeforeMessage.size());
    }

    public String formatHistoryForPrompt(List<QueryMessage> history) {
        if (history == null || history.isEmpty()) {
            return "";
        }

        StringBuilder formattedHistory = new StringBuilder();
        formattedHistory.append("=== LỊCH SỬ HỘI THOẠI TRƯỚC ĐÓ ===\n\n");

        for (QueryMessage message : history) {
            if (message.getSender() == MessageSender.USER) {
                formattedHistory.append("[Người dùng]: ");
            } else {
                formattedHistory.append("[Trợ lý AI]: ");
            }

            formattedHistory.append(message.getContent()).append("\n\n");
        }

        formattedHistory.append("=== KẾT THÚC LỊCH SỬ ===\n\n");

        return formattedHistory.toString();
    }

}