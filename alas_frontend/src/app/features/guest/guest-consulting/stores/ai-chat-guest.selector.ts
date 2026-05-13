import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AiChatGuestState } from './ai-chat-guest.reducer';

export const selectAiChatGuestState = createFeatureSelector<AiChatGuestState>('aiChatGuest');

// Basic selectors
export const selectMessages = createSelector(
  selectAiChatGuestState,
  state => state.messages
);

export const selectChatHistory = createSelector(
  selectAiChatGuestState,
  state => state.chatHistory
);

export const selectCurrentSessionId = createSelector(
  selectAiChatGuestState,
  state => state.currentSessionId
);

export const selectLoading = createSelector(
  selectAiChatGuestState,
  state => state.loading
);

export const selectSending = createSelector(
  selectAiChatGuestState,
  state => state.sending
);

export const selectError = createSelector(
  selectAiChatGuestState,
  state => state.error
);

export const selectHistoryLoading = createSelector(
  selectAiChatGuestState,
  state => state.historyLoading
);

export const selectHistoryError = createSelector(
  selectAiChatGuestState,
  state => state.historyError
);

// Derived selectors
export const selectIsCurrentSession = createSelector(
  selectCurrentSessionId,
  (currentSessionId: string | null) => (sessionId: string) => currentSessionId === sessionId
);

export const selectHasMessages = createSelector(
  selectMessages,
  messages => messages.length > 0
);

export const selectLastMessage = createSelector(
  selectMessages,
  messages => messages.length > 0 ? messages[messages.length - 1] : null
);

export const selectUserMessages = createSelector(
  selectMessages,
  messages => messages.filter(msg => msg.role === 'user')
);

export const selectAIMessages = createSelector(
  selectMessages,
  messages => messages.filter(msg => msg.role === 'ai')
);

export const selectMessagesBySession = createSelector(
  selectAiChatGuestState,
  (state: AiChatGuestState, props: { sessionId: string }) => {
    // This would need to be implemented with a proper entity pattern
    // For now, returns current session messages
    return state.currentSessionId === props.sessionId ? state.messages : [];
  }
);

export const selectChatHistoryWithSessionCheck = createSelector(
  selectChatHistory,
  selectCurrentSessionId,
  (chatHistory, currentSessionId) => ({
    chatHistory,
    currentSessionId
  })
);

export const selectCurrentSessionMessages = createSelector(
  selectMessages,
  selectCurrentSessionId,
  (messages, sessionId) => ({
    messages,
    sessionId
  })
);

// Stats selectors
export const selectTotalChatSessions = createSelector(
  selectChatHistory,
  history => history.length
);

export const selectTotalMessages = createSelector(
  selectChatHistory,
  history => history.reduce((total, chat) => total + chat.messageCount, 0)
);

export const selectLatestChatSession = createSelector(
  selectChatHistory,
  history => history.length > 0 ? history[0] : null
);