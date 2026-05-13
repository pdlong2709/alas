import { createReducer, on } from '@ngrx/store';
import { ChatMessage, ChatHistory } from '../../../models/ai-chat-guest.model';
import * as AiChatGuestActions from './ai-chat-guest.action';

export interface AiChatGuestState {
  messages: ChatMessage[];
  chatHistory: ChatHistory[];
  currentSessionId: string | null;
  loading: boolean;
  sending: boolean;
  error: string | null;
  historyLoading: boolean;
  historyError: string | null;
}

export const initialState: AiChatGuestState = {
  messages: [],
  chatHistory: [],
  currentSessionId: null,
  loading: false,
  sending: false,
  error: null,
  historyLoading: false,
  historyError: null
};

export const aiChatGuestReducer = createReducer(
  initialState,

  // Send message
  on(AiChatGuestActions.sendMessage, (state) => ({
    ...state,
    sending: true,
    error: null
  })),

  on(AiChatGuestActions.sendMessageSuccess, (state, { message, sessionId }) => ({
    ...state,
    messages: [...state.messages, message],
    sending: false,
    currentSessionId: sessionId
  })),

  on(AiChatGuestActions.sendMessageFailure, (state, { error }) => ({
    ...state,
    sending: false,
    error
  })),

  // Load chat history
  on(AiChatGuestActions.loadChatHistory, (state) => ({
    ...state,
    historyLoading: true,
    historyError: null
  })),

  on(AiChatGuestActions.loadChatHistorySuccess, (state, { chatHistory }) => ({
    ...state,
    chatHistory,
    historyLoading: false
  })),

  on(AiChatGuestActions.loadChatHistoryFailure, (state, { error }) => ({
    ...state,
    historyLoading: false,
    historyError: error
  })),

  // Load session messages
  on(AiChatGuestActions.loadSessionMessages, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(AiChatGuestActions.loadSessionMessagesSuccess, (state, { messages }) => ({
    ...state,
    messages,
    loading: false
  })),

  // Session management
  on(AiChatGuestActions.setCurrentSession, (state, { sessionId }) => ({
    ...state,
    currentSessionId: sessionId,
    messages: []
  })),

  on(AiChatGuestActions.deleteSessionSuccess, (state, { sessionId }) => ({
    ...state,
    chatHistory: state.chatHistory.filter(chat => chat.id !== sessionId),
    ...(state.currentSessionId === sessionId && {
      currentSessionId: null,
      messages: []
    })
  })),

  on(AiChatGuestActions.clearAllHistorySuccess, (state) => ({
    ...state,
    chatHistory: [],
    messages: [],
    currentSessionId: null
  }))
);