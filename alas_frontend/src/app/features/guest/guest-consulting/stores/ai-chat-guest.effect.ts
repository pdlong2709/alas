import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { Store } from '@ngrx/store';

import { AiChatGuestService } from '../../services/ai-chat-guest.service';
import * as AiChatGuestActions from './ai-chat-guest.action';
import { ChatMessage, ChatResponse } from '../../../models/ai-chat-guest.model';

@Injectable()
export class AiChatGuestEffects {
  actions$ = inject(Actions);

  constructor(
    private aiChatService: AiChatGuestService,
    private store: Store
  ) {}

  sendMessage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.sendMessage),
      exhaustMap((action) =>
        this.aiChatService.sendMessage(action.content).pipe(
          map((response: ChatResponse) => {
            const assistantMessage: ChatMessage = {
              id: this.generateMessageId(),
              content: response.data.explanation,
              role: 'ai',
              timestamp: new Date(),
              status: 'sent',
              applicableLaws: response.data.applicableLaws || [],
              similarCases: response.data.similarCases || '',
              recommendedActions: response.data.recommendedActions || [],
            };
            
            // Trigger save to storage after successful response
            this.store.dispatch(
              AiChatGuestActions.saveMessagesToStorage({
                messages: [assistantMessage],
                sessionId: action.sessionId
              })
            );
            
            return AiChatGuestActions.sendMessageSuccess({
              message: assistantMessage,
              sessionId: action.sessionId
            });
          }),
          catchError((error) => {
            console.error('Send message error:', error);
            
            const errorMessage: ChatMessage = {
              id: this.generateMessageId(),
              content: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.',
              role: 'ai',
              timestamp: new Date(),
              status: 'error',
              applicableLaws: [],
              similarCases: '',
              recommendedActions: [],
            };
            
            return of(
              AiChatGuestActions.sendMessageFailure({
                error: error.message || 'Không thể gửi tin nhắn',
                sessionId: action.sessionId
              }),
              AiChatGuestActions.sendMessageSuccess({
                message: errorMessage,
                sessionId: action.sessionId
              })
            );
          })
        )
      )
    )
  );

  loadChatHistory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.loadChatHistory),
      switchMap(() => {
        try {
          const chatHistory = this.aiChatService.getChatHistory();
          return of(AiChatGuestActions.loadChatHistorySuccess({ chatHistory }));
        } catch (error: any) {
          return of(
            AiChatGuestActions.loadChatHistoryFailure({
              error: error.message || 'Không thể tải lịch sử trò chuyện'
            })
          );
        }
      })
    )
  );

  loadSessionMessages$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.loadSessionMessages),
      switchMap((action) => {
        try {
          const messages = this.aiChatService.getMessagesFromStorage(action.sessionId);
          return of(
            AiChatGuestActions.loadSessionMessagesSuccess({
              messages,
              sessionId: action.sessionId
            })
          );
        } catch (error: any) {
          return of(
            AiChatGuestActions.loadChatHistoryFailure({
              error: error.message || 'Không thể tải tin nhắn'
            })
          );
        }
      })
    )
  );

  createNewSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.createNewSession),
      map(() => {
        const sessionId = this.aiChatService.generateSessionId();
        return AiChatGuestActions.setCurrentSession({ sessionId });
      })
    )
  );

  deleteSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.deleteSession),
      switchMap((action) => {
        try {
          this.aiChatService.deleteSession(action.sessionId);
          return of(
            AiChatGuestActions.deleteSessionSuccess({ sessionId: action.sessionId }),
            AiChatGuestActions.loadChatHistory()
          );
        } catch (error: any) {
          return of(
            AiChatGuestActions.loadChatHistoryFailure({
              error: error.message || 'Không thể xóa cuộc trò chuyện'
            })
          );
        }
      })
    )
  );

  clearAllHistory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.clearAllHistory),
      switchMap(() => {
        try {
          this.aiChatService.clearAllHistory();
          return of(
            AiChatGuestActions.clearAllHistorySuccess(),
            AiChatGuestActions.loadChatHistory(),
            AiChatGuestActions.createNewSession()
          );
        } catch (error: any) {
          return of(
            AiChatGuestActions.loadChatHistoryFailure({
              error: error.message || 'Không thể xóa tất cả lịch sử'
            })
          );
        }
      })
    )
  );

  saveMessagesToStorage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatGuestActions.saveMessagesToStorage),
      tap((action) => {
        const existingMessages = this.aiChatService.getMessagesFromStorage(action.sessionId);
        const allMessages = [...existingMessages, ...action.messages];
        this.aiChatService.saveMessagesToStorage(allMessages, action.sessionId);
      }),
      map(() => AiChatGuestActions.loadChatHistory())
    )
  );

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}