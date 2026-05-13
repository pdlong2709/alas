import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  catchError,
  exhaustMap,
  map,
  mergeMap,
  of,
  switchMap,
  withLatestFrom,
} from 'rxjs';
import * as AiChatActions from './ai-consultation.action';
import { AiChatService } from '../../services/ai-consultation.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import { selectAnswers, selectMessages } from './ai-consultation.selector';

@Injectable()
export class AiChatEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private aiChatService = inject(AiChatService);
  private toastService = inject(ToastService);

  // ==== Get All Sessions ====
  getAllSessions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getAllSessions),
      exhaustMap((action) =>
        this.aiChatService.getAllSessions(action.payload).pipe(
          map((res) =>
            AiChatActions.getAllSessionsSuccess({ sessions: res.data || [] }),
          ),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Lấy danh sách phiên chat thất bại',
              'error',
            );
            return of(
              AiChatActions.getAllSessionsFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // ==== Get Messages By Session ====
  getMessagesBySession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getMessagesBySession),
      switchMap((action) =>
        this.aiChatService.getMessagesBySession(action.payload).pipe(
          map((res) =>
            AiChatActions.getMessagesBySessionSuccess({
              messages: res.data || [],
            }),
          ),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Lấy tin nhắn thất bại',
              'error',
            );
            return of(
              AiChatActions.getMessagesBySessionFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // Sau khi messages load xong thì dispatch getAiAnswerByMessageId cho từng AI message
  fetchAnswersAfterMessagesLoad$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getMessagesBySessionSuccess),
      mergeMap(({ messages }) => {
        const aiMessages = (messages || []).filter((m) => m.sender === 'AI');
        if (aiMessages.length === 0) return of();
        return of(
          ...aiMessages.map((msg) =>
            AiChatActions.getAiAnswerByMessageId({ messageId: msg.id }),
          ),
        );
      }),
    ),
  );

  // ==== Get AiAnswer By MessageId ====
  getAiAnswerByMessageId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getAiAnswerByMessageId),
      mergeMap((action) =>
        this.aiChatService
          .getAiAnswerByMessageId({ messageId: action.messageId })
          .pipe(
            map((res) =>
              AiChatActions.getAiAnswerByMessageIdSuccess({
                messageId: action.messageId,
                answer: res.data,
              }),
            ),
            catchError((err) =>
              of(
                AiChatActions.getAiAnswerByMessageIdFailure({
                  messageId: action.messageId,
                  error: err.error?.message || '',
                }),
              ),
            ),
          ),
      ),
    ),
  );

  // Sau khi answer load xong thì fetch citations của answer đó
  fetchCitationsAfterAnswerLoad$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getAiAnswerByMessageIdSuccess),
      map(({ answer }) =>
        AiChatActions.getCitationsByAnswerId({
          aiAnswerId: answer.aiAnswerId ?? answer.id,
        }),
      ),
    ),
  );

  // Sau khi AI consulting / regenerate thì fetch citations của answer mới
  fetchCitationsAfterConsulting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AiChatActions.aiConsultingSuccess,
        AiChatActions.reGenerateAnswerSuccess,
      ),
      map(({ answer }) =>
        AiChatActions.getCitationsByAnswerId({
          aiAnswerId: answer.aiAnswerId ?? answer.id,
        }),
      ),
    ),
  );

  // ==== Get Citations By AnswerId ====
  getCitationsByAnswerId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getCitationsByAnswerId),
      mergeMap((action) =>
        this.aiChatService.getCitationsByAnswerId(action.aiAnswerId).pipe(
          map((res) =>
            AiChatActions.getCitationsByAnswerIdSuccess({
              aiAnswerId: action.aiAnswerId,
              citations: res.data || [],
            }),
          ),
          catchError((err) =>
            of(
              AiChatActions.getCitationsByAnswerIdFailure({
                aiAnswerId: action.aiAnswerId,
                error: err.error?.message || '',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // ==== Create New Session ====
  createNewSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.createNewSession),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([_, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.createNewSessionFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService.createSession({ userId: user.id }).pipe(
          map((res) => {
            this.toastService.show('Tạo phiên chat mới thành công', 'success');
            return AiChatActions.createNewSessionSuccess({ session: res.data });
          }),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Tạo phiên chat thất bại',
              'error',
            );
            return of(
              AiChatActions.createNewSessionFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        );
      }),
    ),
  );

  // ==== Delete Session ====
  deleteSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.deleteSession),
      exhaustMap((action) =>
        this.aiChatService.deleteSession(action.payload).pipe(
          map(() => {
            this.toastService.show('Xóa phiên chat thành công', 'success');
            return AiChatActions.deleteSessionSuccess({
              sessionId: action.payload.sessionId,
            });
          }),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Xóa phiên chat thất bại',
              'error',
            );
            return of(
              AiChatActions.deleteSessionFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // ==== Rename Session ====
  renameSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.renameSession),
      exhaustMap((action) =>
        this.aiChatService.renameSession(action.payload).pipe(
          map((res) => {
            this.toastService.show('Đổi tên phiên chat thành công', 'success');
            return AiChatActions.renameSessionSuccess({ session: res.data });
          }),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Đổi tên phiên chat thất bại',
              'error',
            );
            return of(
              AiChatActions.renameSessionFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // ==== Search Sessions ====
  searchSessions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.searchSessions),
      exhaustMap((action) =>
        this.aiChatService.searchSessions(action.payload).pipe(
          map((res) =>
            AiChatActions.searchSessionsSuccess({ sessions: res.data || [] }),
          ),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Tìm kiếm phiên chat thất bại',
              'error',
            );
            return of(
              AiChatActions.searchSessionsFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // ==== AI Consulting ====
  aiConsulting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.aiConsulting),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([action, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.aiConsultingFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService
          .aiConsulting({
            userId: user.id,
            sessionId: action.payload.sessionId,
            question: action.payload.question,
          })
          .pipe(
            map((res) =>
              AiChatActions.aiConsultingSuccess({ answer: res.data }),
            ),
            catchError((err) => {
              this.toastService.show(
                err.error?.message || 'Lỗi khi gọi AI',
                'error',
              );
              return of(
                AiChatActions.aiConsultingFailure({
                  error: err.error?.message || '',
                }),
              );
            }),
          );
      }),
    ),
  );

  // ==== Check And Regenerate ====
  // Luồng:
  //   1. Lấy answer từ store (đã load sẵn) theo aiMessageId
  //   2. Nếu chưa có trong store thì gọi API lấy
  //   3. Kiểm tra status === 'SEND_TO_EXPERT'
  //   4a. Đúng  thì toast + dispatch checkAndRegenerateBlocked tìm userMessage đứng trước rồi dispatch reGenerateAnswer
  //   4b. Sai thì tìm userMessage đứng trước rồi dispatch reGenerateAnswer
  checkAndRegenerate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.checkAndRegenerate),
      withLatestFrom(
        this.store.select(selectAnswers),
        this.store.select(selectMessages),
      ),
      exhaustMap(([action, answers, messages]) => {
        const { aiMessageId } = action;

        // Lấy answer đã có trong store
        const cachedAnswer = answers[aiMessageId];

        // Helper: thực hiện check và dispatch sau khi có answer
        const proceedWithAnswer = (answer: any) => {
          const status: string = answer?.aiAnswerStatus ?? answer?.status ?? '';

          // Chỉ block khi đã gửi cho chuyên gia
          if (status === 'SEND_TO_EXPERT' || status === 'REVIEWED') {
            this.toastService.show(
              'Câu trả lời đã được gửi cho chuyên gia, không thể tạo lại.',
              'error',
            );
            return of(
              AiChatActions.checkAndRegenerateBlocked({
                reason: 'Status is SEND_TO_EXPERT',
              }),
            );
          }

          // Tìm userMessageId
          // Ưu tiên 1: backend đã trả về trong answer
          if (answer?.userMessageId) {
            return of(
              AiChatActions.reGenerateAnswer({
                payload: { messageId: answer.userMessageId },
                originalAiMessageId: aiMessageId,
              }),
            );
          }

          // Ưu tiên 2: tìm user message đứng ngay trước AI message trong list
          const msgIndex = messages.findIndex((m) => m.id === aiMessageId);
          const userMessage =
            msgIndex > 0
              ? [...messages]
                  .slice(0, msgIndex)
                  .reverse()
                  .find((m) => m.sender === 'USER')
              : null;

          if (!userMessage) {
            this.toastService.show(
              'Không tìm thấy câu hỏi gốc để tạo lại.',
              'error',
            );
            return of(
              AiChatActions.checkAndRegenerateBlocked({
                reason: 'User message not found',
              }),
            );
          }

          return of(
            AiChatActions.reGenerateAnswer({
              payload: { messageId: userMessage.id },
              originalAiMessageId: aiMessageId,
            }),
          );
        };

        // Nếu đã có answer trong store thì dùng luôn, không gọi API
        if (cachedAnswer) {
          return proceedWithAnswer(cachedAnswer);
        }

        // Chưa có thì gọi API lấy answer rồi check
        return this.aiChatService
          .getAiAnswerByMessageId({ messageId: aiMessageId })
          .pipe(
            switchMap((res) => proceedWithAnswer(res.data)),
            catchError((err) => {
              this.toastService.show(
                err.error?.message || 'Không thể lấy thông tin câu trả lời.',
                'error',
              );
              return of(
                AiChatActions.checkAndRegenerateBlocked({
                  reason: err.error?.message || 'API error',
                }),
              );
            }),
          );
      }),
    ),
  );

  // ==== Re-generate Answer ====
  reGenerate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.reGenerateAnswer),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([action, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.reGenerateAnswerFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService.reGenerate(action.payload).pipe(
          map((res) =>
            AiChatActions.reGenerateAnswerSuccess({
              answer: res.data,
              originalAiMessageId: action.originalAiMessageId,
            }),
          ),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Lỗi khi tạo lại câu trả lời',
              'error',
            );
            return of(
              AiChatActions.reGenerateAnswerFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        );
      }),
    ),
  );

  // ==== Create Feedback ====
  createFeedback$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.createFeedback),
      exhaustMap((action) =>
        this.aiChatService.createFeedback(action.payload).pipe(
          map((res) => {
            this.toastService.show('Đã gửi đánh giá thành công', 'success');
            return AiChatActions.createFeedbackSuccess({
              feedback: res.data,
              messageId: action.payload.messageId,
              isLike: action.payload.isLike,
            });
          }),
          catchError((err) => {
            this.toastService.show(
              err.error?.message || 'Gửi đánh giá thất bại',
              'error',
            );
            return of(
              AiChatActions.createFeedbackFailure({
                error: err.error?.message || '',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // ==== Delete Feedback ====
  deleteFeedback$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.deleteFeedback),
      map((action) => {
        this.toastService.show('Đã xóa đánh giá', 'success');
        return AiChatActions.deleteFeedbackSuccess({
          messageId: action.messageId,
        });
      }),
    ),
  );

  // ==== Get Random Expert ====
  getRandomExpert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getRandomExpert),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([action, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.getRandomExpertFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService
          .getRandomExpert({
            messageId: action.payload.messageId,
            userId: user.id,
          })
          .pipe(
            map((res) => {
              this.toastService.show(
                'Đã chọn ngẫu nhiên chuyên gia phù hợp',
                'success',
              );
              return AiChatActions.getRandomExpertSuccess({ expert: res.data });
            }),
            catchError((err) => {
              this.toastService.show(
                err.error?.message || 'Không thể chọn chuyên gia ngẫu nhiên',
                'error',
              );
              return of(
                AiChatActions.getRandomExpertFailure({
                  error: err.error?.message || '',
                }),
              );
            }),
          );
      }),
    ),
  );

  // ==== Get All Experts ====
  getAllExperts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.getAllExperts),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([_, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.getAllExpertsFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService
          .getAllExperts({
            userId: user.id,
            userRole: 'EXPERT',
            userStatus: 'ACTIVE',
          })
          .pipe(
            map((res) =>
              AiChatActions.getAllExpertsSuccess({ experts: res.data || [] }),
            ),
            catchError((err) => {
              this.toastService.show(
                err.error?.message || 'Không thể lấy danh sách chuyên gia',
                'error',
              );
              return of(
                AiChatActions.getAllExpertsFailure({
                  error: err.error?.message || '',
                }),
              );
            }),
          );
      }),
    ),
  );

  // ==== Create Expert Review ====
  createExpertReview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.createExpertReview),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([action, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.createExpertReviewFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService
          .createExpertReview({
            messageId: action.payload.messageId,
            expertId: action.payload.expertId,
            userId: user.id,
          })
          .pipe(
            map(() => {
              this.toastService.show(
                'Đã gửi yêu cầu đánh giá đến chuyên gia',
                'success',
              );
              return AiChatActions.createExpertReviewSuccess();
            }),
            catchError((err) => {
              this.toastService.show(
                err.error?.message || 'Không thể gửi yêu cầu đánh giá',
                'error',
              );
              return of(
                AiChatActions.createExpertReviewFailure({
                  error: err.error?.message || '',
                }),
              );
            }),
          );
      }),
    ),
  );

  // ==== Save Session ====
  saveSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiChatActions.saveSession),
      withLatestFrom(this.store.select(selectAuthUser)),
      exhaustMap(([action, user]) => {
        if (!user?.id) {
          this.toastService.show(
            'Không tìm thấy thông tin người dùng',
            'error',
          );
          return of(
            AiChatActions.saveSessionFailure({
              error: 'Không tìm thấy userId',
            }),
          );
        }
        return this.aiChatService
          .saveSession({
            userId: user.id,
            targetId: action.payload.targetId,
            bookmarkType: action.payload.bookmarkType,
          })
          .pipe(
            map((res) => {
              this.toastService.show('Lưu phiên chat thành công', 'success');
              return AiChatActions.saveSessionSuccess({ bookmark: res.data });
            }),
            catchError((err) => {
              this.toastService.show(
                err.error?.message || 'Lưu phiên chat thất bại',
                'error',
              );
              return of(
                AiChatActions.saveSessionFailure({
                  error: err.error?.message || '',
                }),
              );
            }),
          );
      }),
    ),
  );
}
