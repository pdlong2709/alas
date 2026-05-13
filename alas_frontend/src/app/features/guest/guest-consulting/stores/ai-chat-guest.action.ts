import { createAction, props } from '@ngrx/store';
import { ChatMessage, ChatHistory, ChatResponse } from '../../../models/ai-chat-guest.model';

// Send message actions
export const sendMessage = createAction(
  '[AI Chat Guest] Send Message',
  props<{ content: string, sessionId: string }>()
);

export const sendMessageSuccess = createAction(
  '[AI Chat Guest] Send Message Success',
  props<{ message: ChatMessage, sessionId: string }>()
);

export const sendMessageFailure = createAction(
  '[AI Chat Guest] Send Message Failure',
  props<{ error: string, sessionId: string }>()
);

// Load chat history actions
export const loadChatHistory = createAction(
  '[AI Chat Guest] Load Chat History'
);

export const loadChatHistorySuccess = createAction(
  '[AI Chat Guest] Load Chat History Success',
  props<{ chatHistory: ChatHistory[] }>()
);

export const loadChatHistoryFailure = createAction(
  '[AI Chat Guest] Load Chat History Failure',
  props<{ error: string }>()
);

// Load session messages actions
export const loadSessionMessages = createAction(
  '[AI Chat Guest] Load Session Messages',
  props<{ sessionId: string }>()
);

export const loadSessionMessagesSuccess = createAction(
  '[AI Chat Guest] Load Session Messages Success',
  props<{ messages: ChatMessage[], sessionId: string }>()
);

// Chat session management actions
export const createNewSession = createAction(
  '[AI Chat Guest] Create New Session'
);

export const setCurrentSession = createAction(
  '[AI Chat Guest] Set Current Session',
  props<{ sessionId: string }>()
);

export const deleteSession = createAction(
  '[AI Chat Guest] Delete Session',
  props<{ sessionId: string }>()
);

export const deleteSessionSuccess = createAction(
  '[AI Chat Guest] Delete Session Success',
  props<{ sessionId: string }>()
);

export const clearAllHistory = createAction(
  '[AI Chat Guest] Clear All History'
);

export const clearAllHistorySuccess = createAction(
  '[AI Chat Guest] Clear All History Success'
);

// Local storage sync actions
export const saveMessagesToStorage = createAction(
  '[AI Chat Guest] Save Messages To Storage',
  props<{ messages: ChatMessage[], sessionId: string }>()
);

export const loadMessagesFromStorage = createAction(
  '[AI Chat Guest] Load Messages From Storage',
  props<{ sessionId: string }>()
);