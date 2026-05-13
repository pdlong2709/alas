import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  AiChatState,
  ChatSession,
} from '@features/models/ai-consultation.model';

export const selectAiChatState = createFeatureSelector<AiChatState>('aiChat');

// ==================== Loading ====================
export const selectSessionsLoading = createSelector(
  selectAiChatState,
  (s) => s.sessionsLoading,
);
export const selectMessagesLoading = createSelector(
  selectAiChatState,
  (s) => s.messagesLoading,
);
export const selectDeleteLoading = createSelector(
  selectAiChatState,
  (s) => s.deleteLoading,
);
export const selectRenameLoading = createSelector(
  selectAiChatState,
  (s) => s.renameLoading,
);
export const selectFeedbackLoading = createSelector(
  selectAiChatState,
  (s) => s.feedbackLoading,
);
export const selectExpertReviewLoading = createSelector(
  selectAiChatState,
  (s) => s.expertReviewLoading,
);
export const selectExpertsLoading = createSelector(
  selectAiChatState,
  (s) => s.expertsLoading,
);
export const selectAiConsultingLoading = createSelector(
  selectAiChatState,
  (s) => s.aiConsultingLoading,
);
export const selectReGenerateLoading = createSelector(
  selectAiChatState,
  (s) => s.reGenerateLoading,
);
export const selectSaveSessionLoading = createSelector(
  selectAiChatState,
  (s) => s.saveSessionLoading,
);

export const selectAnswerLoadingIds = createSelector(
  selectAiChatState,
  (s) => s.answerLoadingIds,
);

export const selectIsInitialLoading = createSelector(
  selectAiChatState,
  (s) => s.sessionsLoading && s.chatSessions.length === 0,
);
export const selectIsLoading = createSelector(
  selectAiChatState,
  (s) =>
    s.sessionsLoading ||
    s.messagesLoading ||
    s.aiConsultingLoading ||
    s.reGenerateLoading,
);

// ==================== Data ====================
export const selectChatSessions = createSelector(
  selectAiChatState,
  (s) => s.chatSessions,
);
export const selectSelectedSession = createSelector(
  selectAiChatState,
  (s) => s.selectedSession,
);
export const selectMessages = createSelector(
  selectAiChatState,
  (s) => s.messages,
);
export const selectAnswers = createSelector(
  selectAiChatState,
  (s) => s.answers,
);
export const selectCitations = createSelector(
  selectAiChatState,
  (s) => s.citations,
);
export const selectBookmarks = createSelector(
  selectAiChatState,
  (s) => s.bookmarks,
);

export const selectAnswerByMessageId = (messageId: number) =>
  createSelector(selectAnswers, (answers) => answers[messageId] ?? null);

export const selectCitationsByAnswerId = (aiAnswerId: number) =>
  createSelector(selectCitations, (citations) => citations[aiAnswerId] ?? []);

export const selectIsAnswerLoading = (messageId: number) =>
  createSelector(
    selectAnswerLoadingIds,
    selectAnswers,
    (loadingIds, answers) =>
      loadingIds.includes(messageId) && !answers[messageId],
  );

// ==================== Warning ====================
// ai-consultation.selector.ts
export const selectWarningMessages = createSelector(
  selectAiChatState,
  (s) => s.warningMessages,
);

export const selectWarningOwnerDataMessages = createSelector(
  selectAiChatState,
  (s) => s.warningOwnerDataMessages,
);

export const selectWarningSessions = createSelector(
  selectAiChatState,
  (s) => s.warningSessions,
);

export const selectMessageHasWarning = (messageId: number) =>
  createSelector(
    selectWarningMessages,
    (warningMessages) => warningMessages[messageId] ?? false,
  );

export const selectMessageHasOwnerDataWarning = (messageId: number) =>
  createSelector(
    selectWarningOwnerDataMessages,
    (warningOwnerDataMessages) => warningOwnerDataMessages[messageId] ?? false,
  );

export const selectSessionHasWarning = (sessionId: number) =>
  createSelector(
    selectWarningSessions,
    (warningSessions) => warningSessions[sessionId] ?? false,
  );

// ==================== Feedback ====================
export const selectMessageFeedbacks = createSelector(
  selectAiChatState,
  (s) => s.messageFeedbacks,
);
export const selectMessageFeedback = (messageId: number) =>
  createSelector(
    selectMessageFeedbacks,
    (feedbacks) => feedbacks[messageId] ?? null,
  );

// ==================== Expert Review ====================
export const selectShowExpertReviewModal = createSelector(
  selectAiChatState,
  (s) => s.showExpertReviewModal,
);
export const selectCurrentReviewMessage = createSelector(
  selectAiChatState,
  (s) => s.currentReviewMessage,
);
export const selectExpertReviewMode = createSelector(
  selectAiChatState,
  (s) => s.expertReviewMode,
);
export const selectExperts = createSelector(
  selectAiChatState,
  (s) => s.experts,
);
export const selectSelectedExpert = createSelector(
  selectAiChatState,
  (s) => s.selectedExpert,
);

// ==================== UI ====================
export const selectIsFullscreen = createSelector(
  selectAiChatState,
  (s) => s.isFullscreen,
);
export const selectError = createSelector(selectAiChatState, (s) => s.error);
export const selectShowSimilarCasesModal = createSelector(
  selectAiChatState,
  (s) => s.showSimilarCasesModal,
);
export const selectSelectedSimilarCase = createSelector(
  selectAiChatState,
  (s) => s.selectedSimilarCase,
);
export const selectIsSessionSelected = createSelector(
  selectSelectedSession,
  (session) => !!session,
);

// ==================== Grouped Sessions ====================
export const selectTodaySessions = createSelector(
  selectChatSessions,
  (sessions) => {
    const today = new Date().toDateString();
    return sessions.filter(
      (s: ChatSession) => new Date(s.createdAt).toDateString() === today,
    );
  },
);

export const selectYesterdaySessions = createSelector(
  selectChatSessions,
  (sessions) => {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    return sessions.filter(
      (s: ChatSession) => new Date(s.createdAt).toDateString() === yesterday,
    );
  },
);

export const selectOlderSessions = createSelector(
  selectChatSessions,
  (sessions) => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    return sessions.filter(
      (s: ChatSession) =>
        new Date(s.createdAt).toDateString() !== today &&
        new Date(s.createdAt).toDateString() !== yesterday,
    );
  },
);
