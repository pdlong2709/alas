import { createReducer, on } from '@ngrx/store';
import * as AiChatActions from './ai-consultation.action';
import {
  AiChatState,
  ChatMessage,
} from '@features/models/ai-consultation.model';

export type { AiChatState };

export const initialState: AiChatState = {
  sessionsLoading: false,
  messagesLoading: false,
  deleteLoading: false,
  renameLoading: false,
  feedbackLoading: false,
  expertReviewLoading: false,
  expertsLoading: false,
  aiConsultingLoading: false,
  reGenerateLoading: false,
  saveSessionLoading: false,
  answerLoadingIds: [],

  error: null,

  chatSessions: [],
  selectedSession: null,
  selectedBookmark: null,
  messages: [],
  answers: {},
  citations: {},
  bookmarks: [],

  messageFeedbacks: {},

  showExpertReviewModal: false,
  currentReviewMessage: null,
  expertReviewMode: null,
  experts: [],
  selectedExpert: null,

  isFullscreen: false,
  showSimilarCasesModal: false,
  selectedSimilarCase: null,

  warningMessages: {},
  warningOwnerDataMessages: {},
  warningSessions: {},
};

export const aiChatReducer = createReducer(
  initialState,

  // ==================== Get All Sessions ====================
  on(AiChatActions.getAllSessions, (state) => ({
    ...state,
    sessionsLoading: true,
    error: null,
  })),
  on(AiChatActions.getAllSessionsSuccess, (state, { sessions }) => {
    const warningSessions: { [sessionId: number]: boolean } = {};
    (sessions || []).forEach((s) => {
      if (s.hasWarningSimilarCases) {
        warningSessions[s.id] = true;
      }
    });

    return {
      ...state,
      sessionsLoading: false,
      chatSessions: sessions || [],
      warningSessions: { ...state.warningSessions, ...warningSessions },
    };
  }),
  on(AiChatActions.getAllSessionsFailure, (state, { error }) => ({
    ...state,
    sessionsLoading: false,
    error,
  })),

  // ==================== Get Messages By Session ====================
  on(AiChatActions.getMessagesBySession, (state) => ({
    ...state,
    messagesLoading: true,
    error: null,
    answers: {},
    citations: {},
    answerLoadingIds: [],
    warningMessages: {}, // Reset warning messages khi load session mới
  })),
  on(AiChatActions.getMessagesBySessionSuccess, (state, { messages }) => {
    const aiMessageIds = (messages || [])
      .filter((m) => m.sender === 'AI')
      .map((m) => m.id);
    return {
      ...state,
      messagesLoading: false,
      messages: messages || [],
      answerLoadingIds: aiMessageIds,
    };
  }),
  on(AiChatActions.getMessagesBySessionFailure, (state, { error }) => ({
    ...state,
    messagesLoading: false,
    error,
  })),

  // ==================== Get AiAnswer By MessageId ====================
  on(AiChatActions.getAiAnswerByMessageId, (state, { messageId }) => ({
    ...state,
    answerLoadingIds: state.answerLoadingIds.includes(messageId)
      ? state.answerLoadingIds
      : [...state.answerLoadingIds, messageId],
  })),
  on(
    AiChatActions.getAiAnswerByMessageIdSuccess,
    (state, { messageId, answer }) => {
      const hasWarning =
        !!answer.warningSimilarCases &&
        answer.warningSimilarCases.trim().length > 0;
      const hasOwnerDataWarning = answer.ownerData === false;

      // Ưu tiên sessionInfo.id, fallback về selectedSession.id
      const sessionId = answer.sessionInfo?.id ?? state.selectedSession?.id;

      let updatedWarningSessions = { ...state.warningSessions };
      if (hasWarning && sessionId) {
        // CHỈ warningSimilarCases mới highlight session bên trái
        updatedWarningSessions[sessionId] = true;
      }

      return {
        ...state,
        answerLoadingIds: state.answerLoadingIds.filter(
          (id) => id !== messageId,
        ),
        answers: { ...state.answers, [messageId]: answer },
        warningMessages: { ...state.warningMessages, [messageId]: hasWarning },
        warningOwnerDataMessages: {
          ...state.warningOwnerDataMessages,
          [messageId]: hasOwnerDataWarning,
        },
        warningSessions: updatedWarningSessions,
      };
    },
  ),

  on(AiChatActions.getAiAnswerByMessageIdFailure, (state, { messageId }) => ({
    ...state,
    answerLoadingIds: state.answerLoadingIds.filter((id) => id !== messageId),
  })),

  // ==================== Get Citations By AnswerId ====================
  on(
    AiChatActions.getCitationsByAnswerIdSuccess,
    (state, { aiAnswerId, citations }) => ({
      ...state,
      citations: { ...state.citations, [aiAnswerId]: citations },
    }),
  ),
  on(AiChatActions.getCitationsByAnswerIdFailure, (state) => ({ ...state })),

  // ==================== Create New Session ====================
  on(AiChatActions.createNewSession, (state) => ({
    ...state,
    sessionsLoading: true,
    error: null,
  })),
  on(AiChatActions.createNewSessionSuccess, (state, { session }) => ({
    ...state,
    sessionsLoading: false,
    chatSessions: [session, ...state.chatSessions],
    selectedSession: session,
    messages: [],
    answers: {},
    citations: {},
    answerLoadingIds: [],
    messageFeedbacks: {},
    warningMessages: {},
    warningOwnerDataMessages: {},
  })),
  on(AiChatActions.createNewSessionFailure, (state, { error }) => ({
    ...state,
    sessionsLoading: false,
    error,
  })),

  // ==================== Delete Session ====================
  on(AiChatActions.deleteSession, (state) => ({
    ...state,
    deleteLoading: true,
    error: null,
  })),
  on(AiChatActions.deleteSessionSuccess, (state, { sessionId }) => {
    const shouldReset = state.selectedSession?.id === sessionId;
    // Xóa warning của session
    const updatedWarningSessions = { ...state.warningSessions };
    delete updatedWarningSessions[sessionId];

    return {
      ...state,
      deleteLoading: false,
      chatSessions: state.chatSessions.filter((s) => s.id !== sessionId),
      selectedSession: shouldReset ? null : state.selectedSession,
      messages: shouldReset ? [] : state.messages,
      answers: shouldReset ? {} : state.answers,
      citations: shouldReset ? {} : state.citations,
      answerLoadingIds: shouldReset ? [] : state.answerLoadingIds,
      messageFeedbacks: shouldReset ? {} : state.messageFeedbacks,
      warningMessages: shouldReset ? {} : state.warningMessages,
      warningOwnerDataMessages: shouldReset
        ? {}
        : state.warningOwnerDataMessages,
      warningSessions: updatedWarningSessions,
    };
  }),
  on(AiChatActions.deleteSessionFailure, (state, { error }) => ({
    ...state,
    deleteLoading: false,
    error,
  })),

  // ==================== Rename Session ====================
  on(AiChatActions.renameSession, (state) => ({
    ...state,
    renameLoading: true,
    error: null,
  })),
  on(AiChatActions.renameSessionSuccess, (state, { session }) => ({
    ...state,
    renameLoading: false,
    chatSessions: state.chatSessions.map((s) =>
      s.id === session.id ? { ...s, title: session.title } : s,
    ),
    selectedSession:
      state.selectedSession?.id === session.id
        ? { ...state.selectedSession, title: session.title }
        : state.selectedSession,
  })),
  on(AiChatActions.renameSessionFailure, (state, { error }) => ({
    ...state,
    renameLoading: false,
    error,
  })),

  // ==================== Search Sessions ====================
  on(AiChatActions.searchSessions, (state) => ({
    ...state,
    sessionsLoading: true,
    error: null,
  })),
  on(AiChatActions.searchSessionsSuccess, (state, { sessions }) => {
    const warningSessions: { [sessionId: number]: boolean } = {};
    (sessions || []).forEach((s) => {
      if (s.hasWarningSimilarCases) {
        warningSessions[s.id] = true;
      }
    });

    return {
      ...state,
      sessionsLoading: false,
      chatSessions: sessions || [],
      warningSessions: { ...state.warningSessions, ...warningSessions },
    };
  }),
  on(AiChatActions.searchSessionsFailure, (state, { error }) => ({
    ...state,
    sessionsLoading: false,
    error,
  })),

  // ==================== AI Consulting ====================
  on(AiChatActions.aiConsulting, (state) => ({
    ...state,
    aiConsultingLoading: true,
    error: null,
  })),
  on(AiChatActions.aiConsultingSuccess, (state, { answer }) => {
    const answerId = answer.aiAnswerId ?? answer.id;

    const hasWarning =
      !!answer.warningSimilarCases &&
      answer.warningSimilarCases.trim().length > 0;

    const hasOwnerDataWarning = answer.ownerData === false;

    // CHỈ warningSimilarCases mới highlight session, fallback về selectedSession.id
    const sessionId = answer.sessionInfo?.id ?? state.selectedSession?.id;
    let updatedWarningSessions = { ...state.warningSessions };
    if (hasWarning && sessionId) {
      updatedWarningSessions[sessionId] = true;
    }

    const newMessage: ChatMessage = {
      id: answerId,
      sender: 'AI',
      content: '',
      createdAt: answer.createdAt || new Date().toISOString(),
    };

    let updatedSessions = state.chatSessions;
    let updatedSelectedSession = state.selectedSession;
    if (answer.sessionInfo?.id) {
      updatedSessions = state.chatSessions.map((s) =>
        s.id === answer.sessionInfo!.id ? { ...s, ...answer.sessionInfo } : s,
      );
      if (state.selectedSession?.id === answer.sessionInfo.id) {
        updatedSelectedSession = {
          ...state.selectedSession,
          ...answer.sessionInfo,
        };
      }
    }

    return {
      ...state,
      aiConsultingLoading: false,
      chatSessions: updatedSessions,
      selectedSession: updatedSelectedSession,
      messages: [...state.messages, newMessage],
      answers: { ...state.answers, [answerId]: answer },
      answerLoadingIds: state.answerLoadingIds.filter((id) => id !== answerId),
      warningMessages: { ...state.warningMessages, [answerId]: hasWarning },
      warningOwnerDataMessages: {
        ...state.warningOwnerDataMessages,
        [answerId]: hasOwnerDataWarning,
      },
      warningSessions: updatedWarningSessions,
    };
  }),
  on(AiChatActions.aiConsultingFailure, (state, { error }) => ({
    ...state,
    aiConsultingLoading: false,
    error,
  })),

  // ==================== Check And Regenerate ====================
  on(AiChatActions.checkAndRegenerateBlocked, (state) => ({
    ...state,
    reGenerateLoading: false,
  })),

  // ==================== Re-generate Answer ====================
  on(AiChatActions.reGenerateAnswer, (state) => ({
    ...state,
    reGenerateLoading: true,
    error: null,
  })),
  on(
    AiChatActions.reGenerateAnswerSuccess,
    (state, { answer, originalAiMessageId }) => {
      const newAnswerId = answer.aiAnswerId ?? answer.id;

      const hasWarning =
        !!answer.warningSimilarCases &&
        answer.warningSimilarCases.trim().length > 0;

      const hasOwnerDataWarning = answer.ownerData === false;

      // CHỈ warningSimilarCases mới highlight session, fallback về selectedSession.id
      const sessionId = answer.sessionInfo?.id ?? state.selectedSession?.id;
      let updatedWarningSessions = { ...state.warningSessions };
      if (hasWarning && sessionId) {
        updatedWarningSessions[sessionId] = true;
      }

      let updatedSessions = state.chatSessions;
      let updatedSelectedSession = state.selectedSession;
      if (answer.sessionInfo?.id) {
        updatedSessions = state.chatSessions.map((s) =>
          s.id === answer.sessionInfo!.id ? { ...s, ...answer.sessionInfo } : s,
        );
        if (state.selectedSession?.id === answer.sessionInfo.id) {
          updatedSelectedSession = {
            ...state.selectedSession,
            ...answer.sessionInfo,
          };
        }
      }

      const newAiMessage: ChatMessage = {
        id: newAnswerId,
        sender: 'AI',
        content: '',
        createdAt: answer.createdAt || new Date().toISOString(),
      };

      const updatedMessages = state.messages.map((m) =>
        m.id === originalAiMessageId ? newAiMessage : m,
      );

      const updatedAnswers = { ...state.answers };
      delete updatedAnswers[originalAiMessageId];

      const updatedLoadingIds = state.answerLoadingIds.filter(
        (id) => id !== originalAiMessageId && id !== newAnswerId,
      );

      const updatedWarningMessages = { ...state.warningMessages };
      delete updatedWarningMessages[originalAiMessageId];
      updatedWarningMessages[newAnswerId] = hasWarning;

      const updatedWarningOwnerDataMessages = {
        ...state.warningOwnerDataMessages,
      };
      delete updatedWarningOwnerDataMessages[originalAiMessageId];
      updatedWarningOwnerDataMessages[newAnswerId] = hasOwnerDataWarning;

      return {
        ...state,
        reGenerateLoading: false,
        chatSessions: updatedSessions,
        selectedSession: updatedSelectedSession,
        messages: updatedMessages,
        answers: { ...updatedAnswers, [newAnswerId]: answer },
        answerLoadingIds: updatedLoadingIds,
        warningMessages: updatedWarningMessages,
        warningOwnerDataMessages: updatedWarningOwnerDataMessages,
        warningSessions: updatedWarningSessions,
      };
    },
  ),
  on(AiChatActions.reGenerateAnswerFailure, (state, { error }) => ({
    ...state,
    reGenerateLoading: false,
    error,
  })),

  // ==================== Message Actions ====================
  on(AiChatActions.addUserMessage, (state, { content }) => ({
    ...state,
    messages: [
      ...state.messages,
      {
        id: Date.now(),
        sender: 'USER' as const,
        content,
        createdAt: new Date().toISOString(),
      },
    ],
  })),
  on(AiChatActions.addAiMessage, (state, { message }) => ({
    ...state,
    messages: [...state.messages, message],
  })),
  on(
    AiChatActions.updateAiMessage,
    (state, { messageId, content, createdAt }) => ({
      ...state,
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, content, createdAt } : m,
      ),
    }),
  ),

  // ==================== Feedback ====================
  on(AiChatActions.createFeedback, (state) => ({
    ...state,
    feedbackLoading: true,
    error: null,
  })),
  on(AiChatActions.createFeedbackSuccess, (state, { messageId, isLike }) => ({
    ...state,
    feedbackLoading: false,
    messageFeedbacks: { ...state.messageFeedbacks, [messageId]: isLike },
  })),
  on(AiChatActions.createFeedbackFailure, (state, { error }) => ({
    ...state,
    feedbackLoading: false,
    error,
  })),
  on(AiChatActions.deleteFeedback, (state) => ({
    ...state,
    feedbackLoading: true,
  })),
  on(AiChatActions.deleteFeedbackSuccess, (state, { messageId }) => {
    const updated = { ...state.messageFeedbacks };
    delete updated[messageId];
    return { ...state, feedbackLoading: false, messageFeedbacks: updated };
  }),
  on(AiChatActions.deleteFeedbackFailure, (state, { error }) => ({
    ...state,
    feedbackLoading: false,
    error,
  })),

  // ==================== Expert Review ====================
  on(AiChatActions.openExpertReviewModal, (state, { message }) => ({
    ...state,
    showExpertReviewModal: true,
    currentReviewMessage: message,
    expertReviewMode: null,
    experts: [],
    selectedExpert: null,
  })),
  on(AiChatActions.closeExpertReviewModal, (state) => ({
    ...state,
    showExpertReviewModal: false,
    currentReviewMessage: null,
    expertReviewMode: null,
    experts: [],
    selectedExpert: null,
  })),
  on(AiChatActions.setExpertReviewMode, (state, { mode }) => ({
    ...state,
    expertReviewMode: mode,
  })),
  on(AiChatActions.getRandomExpert, (state) => ({
    ...state,
    expertReviewLoading: true,
    error: null,
  })),
  on(AiChatActions.getRandomExpertSuccess, (state, { expert }) => ({
    ...state,
    expertReviewLoading: false,
    selectedExpert: expert,
  })),
  on(AiChatActions.getRandomExpertFailure, (state, { error }) => ({
    ...state,
    expertReviewLoading: false,
    error,
  })),
  on(AiChatActions.getAllExperts, (state) => ({
    ...state,
    expertsLoading: true,
    error: null,
  })),
  on(AiChatActions.getAllExpertsSuccess, (state, { experts }) => ({
    ...state,
    expertsLoading: false,
    experts,
  })),
  on(AiChatActions.getAllExpertsFailure, (state, { error }) => ({
    ...state,
    expertsLoading: false,
    error,
  })),
  on(AiChatActions.setSelectedExpert, (state, { expert }) => ({
    ...state,
    selectedExpert: expert,
  })),
  on(AiChatActions.createExpertReview, (state) => ({
    ...state,
    expertReviewLoading: true,
    error: null,
  })),
  on(AiChatActions.createExpertReviewSuccess, (state) => ({
    ...state,
    expertReviewLoading: false,
    showExpertReviewModal: false,
    currentReviewMessage: null,
    expertReviewMode: null,
    experts: [],
    selectedExpert: null,
  })),
  on(AiChatActions.createExpertReviewFailure, (state, { error }) => ({
    ...state,
    expertReviewLoading: false,
    error,
  })),

  // ==================== Save Session ====================
  on(AiChatActions.saveSession, (state) => ({
    ...state,
    saveSessionLoading: true,
    error: null,
  })),
  on(AiChatActions.saveSessionSuccess, (state, { bookmark }) => ({
    ...state,
    saveSessionLoading: false,
    bookmarks: [bookmark, ...state.bookmarks],
    selectedBookmark: bookmark,
  })),
  on(AiChatActions.saveSessionFailure, (state, { error }) => ({
    ...state,
    saveSessionLoading: false,
    error,
  })),

  // ==================== Session UI ====================
  on(AiChatActions.setSelectedSession, (state, { session }) => ({
    ...state,
    selectedSession: session,
  })),
  on(AiChatActions.updateSessionInfo, (state, { session }) => ({
    ...state,
    chatSessions: state.chatSessions.map((s) =>
      s.id === session.id ? { ...s, ...session } : s,
    ),
    selectedSession:
      state.selectedSession?.id === session.id
        ? { ...state.selectedSession, ...session }
        : state.selectedSession,
  })),
  on(AiChatActions.resetSelectedSession, (state) => ({
    ...state,
    selectedSession: null,
  })),
  on(AiChatActions.resetMessages, (state) => ({
    ...state,
    messages: [],
    answers: {},
    citations: {},
    answerLoadingIds: [],
    warningMessages: {},
    warningOwnerDataMessages: {},
  })),
  on(AiChatActions.setMessageFeedback, (state, { messageId, isLike }) => ({
    ...state,
    messageFeedbacks: { ...state.messageFeedbacks, [messageId]: isLike },
  })),

  // ==================== UI ====================
  on(AiChatActions.toggleFullscreen, (state) => ({
    ...state,
    isFullscreen: !state.isFullscreen,
  })),
  on(AiChatActions.setFullscreen, (state, { isFullscreen }) => ({
    ...state,
    isFullscreen,
  })),

  // ==================== Similar Cases Modal ====================
  on(AiChatActions.openSimilarCasesModal, (state, { similarCase }) => ({
    ...state,
    showSimilarCasesModal: true,
    selectedSimilarCase: similarCase,
  })),
  on(AiChatActions.closeSimilarCasesModal, (state) => ({
    ...state,
    showSimilarCasesModal: false,
    selectedSimilarCase: null,
  })),
);
