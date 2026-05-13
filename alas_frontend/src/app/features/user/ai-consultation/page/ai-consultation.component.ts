import {
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectorRef,
  AfterViewChecked,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { take, filter } from 'rxjs';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Scale,
  Search,
  MessageSquare,
  MessageSquarePlus,
  MessagesSquare,
  Send,
  User,
  Bot,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Trash2,
  Edit2,
  X,
  Clock,
  Sparkles,
  MessageCircleDashed,
  Maximize2,
  Minimize2,
  UserCircle,
  Mail,
  Calendar,
  Award,
  Check,
  Users,
  Shuffle,
  Save,
  ListChecks,
  AlertTriangle,
  Info,
  Menu,
  LogOut,
  ExternalLink,
} from 'lucide-angular';
import * as AiChatActions from '../store/ai-consultation.action';
import * as AiChatSelectors from '../store/ai-consultation.selector';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import {
  ChatSession,
  ChatMessage,
  Expert,
  AiAnswer,
  SimilarCase,
  Citation,
  HierarchicalCitation,
  ArticleCitation,
  ClauseCitation,
  PointCitation,
} from '@features/models/ai-consultation.model';
import {
  GetSuggestedQuestionListRequest,
  SearchSuggestedQuestionRequest,
  SuggestedQuestionCategoryResponse,
  SuggestedQuestionResponse,
} from '@features/models/suggested-question.model';
import { SuggestedQuestionService } from '../../services/suggested-question.service';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    CustomDropdownComponent,
  ],
  templateUrl: './ai-consultation.component.html',
  styleUrls: ['./ai-consultation.component.scss'],
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Scale,
        Search,
        MessageSquare,
        MessageSquarePlus,
        MessagesSquare,
        Send,
        User,
        Bot,
        ThumbsUp,
        ThumbsDown,
        RefreshCw,
        Trash2,
        Edit2,
        X,
        Clock,
        Sparkles,
        MessageCircleDashed,
        Maximize2,
        Minimize2,
        UserCircle,
        Mail,
        Calendar,
        Award,
        Check,
        Users,
        Shuffle,
        Save,
        ListChecks,
        AlertTriangle,
        Info,
        Menu,
        LogOut,
        ExternalLink
      }),
    },
  ],
})
export class AiConsultationComponent
  implements OnInit, OnDestroy, AfterViewChecked
{
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('renameInput') renameInput!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;

  private store = inject(Store);
  private cdr = inject(ChangeDetectorRef);
  private sanitizer = inject(DomSanitizer);
  private route = inject(ActivatedRoute);
  private suggestedQuestionService = inject(SuggestedQuestionService);
  private router = inject(Router);
  private pendingScrollAiAnswerId: number | null = null;

  userId = 0;
  userAvatar = '';
  private shouldScrollToBottom = false;

  // ===== Store Observables =====
  isInitialLoading$ = this.store.select(AiChatSelectors.selectIsInitialLoading);
  chatSessions$ = this.store.select(AiChatSelectors.selectChatSessions);
  selectedSession$ = this.store.select(AiChatSelectors.selectSelectedSession);
  messages$ = this.store.select(AiChatSelectors.selectMessages);
  answers$ = this.store.select(AiChatSelectors.selectAnswers);
  citations$ = this.store.select(AiChatSelectors.selectCitations);
  answerLoadingIds$ = this.store.select(AiChatSelectors.selectAnswerLoadingIds);
  aiConsultingLoading$ = this.store.select(
    AiChatSelectors.selectAiConsultingLoading,
  );
  reGenerateLoading$ = this.store.select(
    AiChatSelectors.selectReGenerateLoading,
  );
  deleteLoading$ = this.store.select(AiChatSelectors.selectDeleteLoading);
  renameLoading$ = this.store.select(AiChatSelectors.selectRenameLoading);
  feedbackLoading$ = this.store.select(AiChatSelectors.selectFeedbackLoading);
  messageFeedbacks$ = this.store.select(AiChatSelectors.selectMessageFeedbacks);
  todaySessions$ = this.store.select(AiChatSelectors.selectTodaySessions);
  yesterdaySessions$ = this.store.select(
    AiChatSelectors.selectYesterdaySessions,
  );
  olderSessions$ = this.store.select(AiChatSelectors.selectOlderSessions);
  showExpertReviewModal$ = this.store.select(
    AiChatSelectors.selectShowExpertReviewModal,
  );
  currentReviewMessage$ = this.store.select(
    AiChatSelectors.selectCurrentReviewMessage,
  );
  expertReviewMode$ = this.store.select(AiChatSelectors.selectExpertReviewMode);
  experts$ = this.store.select(AiChatSelectors.selectExperts);
  selectedExpert$ = this.store.select(AiChatSelectors.selectSelectedExpert);
  expertsLoading$ = this.store.select(AiChatSelectors.selectExpertsLoading);
  expertReviewLoading$ = this.store.select(
    AiChatSelectors.selectExpertReviewLoading,
  );
  isFullscreen$ = this.store.select(AiChatSelectors.selectIsFullscreen);

  // ===== Local mirrors =====
  chatSessions: ChatSession[] = [];
  selectedSession: ChatSession | null = null;
  messages: ChatMessage[] = [];
  answers: { [messageId: number]: AiAnswer } = {};
  warningMessages: { [key: number]: boolean } = {};
  warningSessions: { [key: number]: boolean } = {};
  warningOwnerDataMessages: { [key: number]: boolean } = {};
  citations: { [aiAnswerId: number]: Citation[] } = {};
  answerLoadingIds: number[] = [];
  aiConsultingLoading = false;
  reGenerateLoading = false;
  deleteLoading = false;
  renameLoading = false;
  feedbackLoading = false;
  messageFeedbacks: { [key: number]: boolean | null } = {};
  todaySessions: ChatSession[] = [];
  yesterdaySessions: ChatSession[] = [];
  olderSessions: ChatSession[] = [];
  showExpertReviewModal = false;
  currentReviewMessage: ChatMessage | null = null;
  expertReviewMode: 'random' | 'select' | null = null;
  experts: Expert[] = [];
  selectedExpert: Expert | null = null;
  expertsLoading = false;
  expertReviewLoading = false;
  isFullscreen = false;
  mobileSidebarOpen = false;
  isMobileFullscreen = false;
  currentSimilarCase: SimilarCase | null = null;

  // Search
  searchTitle = '';
  searchTimeout: any;
  suggestQuestionTimeout: any;

  // Input
  currentQuestion = '';
  suggestedQuestionCategories: SuggestedQuestionCategoryResponse[] = [];
  selectedSuggestedCategoryId: number | null = null;
  selectedSuggestedCategoryLabel = 'Tất cả danh mục';
  suggestedQuestions: SuggestedQuestionResponse[] = [];
  suggestedQuestionsLoading = false;
  showSuggestedQuestions = false;
  showUsageGuideModal = false;
  // Idle highlight (if user is inactive for a period)
  showIdleHighlight = false;
  private idleTimeout: any = null;
  private _idleHandler: any = null;
  private readonly idleDurationMs = 30000; // 30s
  private suggestedRequestId = 0;
  private questionInputBlurTimeout: any;

  // Rename
  renameMode = false;
  newTitle = '';
  sessionToRename: ChatSession | null = null;

  // Modals
  showDeleteModal = false;
  showFeedbackModal = false;
  sessionToDelete: ChatSession | null = null;
  currentFeedbackMessage: ChatMessage | null = null;
  feedbackComment = '';
  feedbackIsLike = true;
  expertSearchTerm = '';

  // Similar Cases Modal
  showSimilarCasesModal = false;
  similarCasesModalData: { title: string; htmlContent: string } | null = null;
  private similarCasesMap = new Map<string, SimilarCase>();

  // Regenerate tracking
  regeneratingMessageId: number | null = null;

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.subscribeToStore();
    this.setupClickDelegation();
    this.handleNotificationNavigation();
    this.loadSuggestedQuestionCategories();
    this.loadSuggestedQuestionsByCategory();
    this.checkMobileScreen();
    window.addEventListener('resize', this.checkMobileScreen.bind(this));
    // Idle listeners to prompt usage guide when user is inactive
    this.setupIdleListeners();
    this.resetIdleTimer();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.scrollToBottom();
    }, 100);
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      setTimeout(() => {
        this.scrollToBottom();
      }, 100);
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    if (this.suggestQuestionTimeout) clearTimeout(this.suggestQuestionTimeout);
    if (this.questionInputBlurTimeout)
      clearTimeout(this.questionInputBlurTimeout);
    this.store.dispatch(AiChatActions.resetSelectedSession());
    this.store.dispatch(AiChatActions.resetMessages());
    this.store.dispatch(AiChatActions.closeExpertReviewModal());
    window.removeEventListener('resize', this.checkMobileScreen.bind(this));
    this.removeIdleListeners();
    if (this.idleTimeout) clearTimeout(this.idleTimeout);
  }

  // ==================== Store subscription ====================

  private subscribeToStore(): void {
    this.subscriptions.push(
      this.store.select(selectAuthUser).subscribe((user) => {
        if (user?.id && user.id !== this.userId) {
          this.userId = user.id;
          this.userAvatar = user.avatar || '';
          this.loadChatSessions();
        }
      }),

      this.chatSessions$.subscribe((v) => {
        this.chatSessions = v || [];
        this.cdr.markForCheck();
      }),
      this.selectedSession$.subscribe((v) => {
        this.selectedSession = v;
        this.cdr.markForCheck();
      }),

      this.messages$.subscribe((v) => {
        this.messages = v || [];
        this.shouldScrollToBottom = true;
        this.cdr.markForCheck();
      }),

      this.answerLoadingIds$.subscribe((v) => {
        this.answerLoadingIds = v || [];
        this.cdr.markForCheck();
      }),

      this.answers$.subscribe((v) => {
        this.answers = v || {};
        this.cdr.markForCheck();
        setTimeout(() => this.bindAccordionEvents(), 100);
      }),

      this.store
        .select(AiChatSelectors.selectWarningMessages)
        .subscribe((v) => {
          this.warningMessages = v || {};
          this.cdr.markForCheck();
        }),

      this.store
        .select(AiChatSelectors.selectWarningSessions)
        .subscribe((v) => {
          this.warningSessions = v || {};
          this.cdr.markForCheck();
        }),

      this.citations$.subscribe((v) => {
        this.citations = v || {};
        this.cdr.markForCheck();
      }),

      this.aiConsultingLoading$.subscribe((v) => {
        this.aiConsultingLoading = v;
        if (v) this.shouldScrollToBottom = true;
        this.cdr.markForCheck();
      }),

      this.reGenerateLoading$.subscribe((v) => {
        this.reGenerateLoading = v;
        if (!v) this.regeneratingMessageId = null;
        this.cdr.markForCheck();
      }),

      this.deleteLoading$.subscribe((v) => {
        this.deleteLoading = v;
        this.cdr.markForCheck();
      }),
      this.renameLoading$.subscribe((v) => {
        this.renameLoading = v;
        this.cdr.markForCheck();
      }),
      this.feedbackLoading$.subscribe((v) => {
        this.feedbackLoading = v;
        this.cdr.markForCheck();
      }),
      this.messageFeedbacks$.subscribe((v) => {
        this.messageFeedbacks = v || {};
        this.cdr.markForCheck();
      }),
      this.todaySessions$.subscribe((v) => {
        this.todaySessions = v || [];
        this.cdr.markForCheck();
      }),
      this.yesterdaySessions$.subscribe((v) => {
        this.yesterdaySessions = v || [];
        this.cdr.markForCheck();
      }),
      this.olderSessions$.subscribe((v) => {
        this.olderSessions = v || [];
        this.cdr.markForCheck();
      }),
      this.showExpertReviewModal$.subscribe((v) => {
        this.showExpertReviewModal = v;
        this.cdr.markForCheck();
      }),
      this.currentReviewMessage$.subscribe((v) => {
        this.currentReviewMessage = v;
        this.cdr.markForCheck();
      }),
      this.expertReviewMode$.subscribe((v) => {
        this.expertReviewMode = v;
        this.cdr.markForCheck();
      }),
      this.experts$.subscribe((v) => {
        this.experts = v || [];
        this.cdr.markForCheck();
      }),
      this.selectedExpert$.subscribe((v) => {
        this.selectedExpert = v;
        this.cdr.markForCheck();
      }),
      this.expertsLoading$.subscribe((v) => {
        this.expertsLoading = v;
        this.cdr.markForCheck();
      }),
      this.expertReviewLoading$.subscribe((v) => {
        this.expertReviewLoading = v;
        this.cdr.markForCheck();
      }),
      this.isFullscreen$.subscribe((v) => {
        this.isFullscreen = v;
        this.cdr.markForCheck();
      }),
      this.messages$.subscribe((v) => {
        this.messages = v || [];
        this.shouldScrollToBottom = true;
        this.cdr.markForCheck();

        // Nếu có pending aiAnswerId, chờ answers load xong rồi scroll
        if (this.pendingScrollAiAnswerId && v && v.length > 0) {
          const targetId = this.pendingScrollAiAnswerId;
          const msgExists = v.some(
            (m) => m.id === targetId && m.sender === 'AI',
          );
          if (msgExists) {
            this.shouldScrollToBottom = false; // Không scroll xuống cuối
            this.pendingScrollAiAnswerId = null;
            // Đợi answers load (getAiAnswerByMessageId chạy async)
            setTimeout(() => this.scrollAndHighlightMessage(targetId), 1200);
          }
        }
      }),
      this.store
        .select(AiChatSelectors.selectWarningOwnerDataMessages)
        .subscribe((v) => {
          this.warningOwnerDataMessages = v || {};
          this.cdr.markForCheck();
        }),
    );
  }

  // ==================== Event delegation cho innerHTML buttons ====================

  private setupClickDelegation(): void {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('[data-open-case]') as HTMLElement | null;
      if (!btn) return;
      const key = btn.getAttribute('data-open-case');
      if (!key) return;
      const similarCase = this.similarCasesMap.get(key);
      if (similarCase) {
        e.preventDefault();
        e.stopPropagation();
        this.openSimilarCasesModal(similarCase);
      }
    };
    document.addEventListener('click', handler, true);
    this.subscriptions.push({
      unsubscribe: () => document.removeEventListener('click', handler, true),
    } as any);
  }

  // ==================== Idle detection for usage guide prompt ====================
  private setupIdleListeners(): void {
    if (this._idleHandler) return;
    this._idleHandler = () => this.resetIdleTimer();
    const events = ['mousemove', 'keydown', 'touchstart', 'click'];
    events.forEach((ev) => document.addEventListener(ev, this._idleHandler, true));
  }

  private removeIdleListeners(): void {
    if (!this._idleHandler) return;
    const events = ['mousemove', 'keydown', 'touchstart', 'click'];
    events.forEach((ev) => document.removeEventListener(ev, this._idleHandler, true));
    this._idleHandler = null;
  }

  private resetIdleTimer(): void {
    if (this.idleTimeout) clearTimeout(this.idleTimeout);
    this.showIdleHighlight = false;
    this.cdr.markForCheck();
    this.idleTimeout = setTimeout(() => this.onIdleTriggered(), this.idleDurationMs);
  }

  private onIdleTriggered(): void {
    this.showIdleHighlight = true;
    this.cdr.markForCheck();
  }

  private bindAccordionEvents(): void {
    document
      .querySelectorAll('.similar-case-header[data-target]')
      .forEach((header) => {
        if (header.hasAttribute('data-bound')) return;
        const targetId = header.getAttribute('data-target');
        if (!targetId) return;
        const content = document.getElementById(`content-${targetId}`);
        const icon = document.getElementById(`icon-${targetId}`);
        if (content && icon) {
          header.setAttribute('data-bound', 'true');
          header.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isVisible = content.style.display !== 'none';
            content.style.display = isVisible ? 'none' : 'block';
            icon.innerHTML = isVisible ? '▶' : '▼';
          });
        }
      });
  }

  private handleNotificationNavigation(): void {
    const params = this.route.snapshot.queryParams;
    const sessionId = params['sessionId'] ? +params['sessionId'] : null;
    const aiAnswerId = params['aiAnswerId'] ? +params['aiAnswerId'] : null;

    if (!sessionId) return;

    if (aiAnswerId) {
      this.pendingScrollAiAnswerId = aiAnswerId;
    }

    // Chờ sessions load xong rồi select session
    const sub = this.chatSessions$
      .pipe(
        filter((sessions) => !!sessions && sessions.length > 0),
        take(1),
      )
      .subscribe((sessions) => {
        const session = sessions.find((s) => s.id === sessionId);
        if (session) {
          this.selectChatSession(session);
        }
      });
    this.subscriptions.push(sub);
  }

  private scrollAndHighlightMessage(aiAnswerId: number): void {
    const container = this.messagesContainer?.nativeElement as HTMLElement;
    if (!container) return;

    // Tìm đúng element theo data-message-id
    const targetEl = container.querySelector(
      `[data-message-id="${aiAnswerId}"]`,
    ) as HTMLElement | null;

    if (!targetEl) {
      // Thử lại sau nếu DOM chưa render kịp
      setTimeout(() => this.scrollAndHighlightMessage(aiAnswerId), 500);
      return;
    }

    // Scroll đến element
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Highlight
    targetEl.classList.add('message-highlighted');
    setTimeout(() => targetEl.classList.remove('message-highlighted'), 3000);
  }

  // ==================== Actions ====================

  loadChatSessions(): void {
    if (!this.userId) return;
    this.store.dispatch(
      AiChatActions.getAllSessions({ payload: { userId: this.userId } }),
    );
  }

  loadMessages(sessionId: number): void {
    if (!this.userId) return;
    this.similarCasesMap.clear();
    this.store.dispatch(AiChatActions.resetMessages());
    this.store.dispatch(
      AiChatActions.getMessagesBySession({
        payload: { userId: this.userId, sessionId },
      }),
    );
  }

  createNewChat(): void {
    if (!this.userId || this.isLoading()) return;
    this.store.dispatch(
      AiChatActions.createNewSession({ payload: { userId: this.userId } }),
    );
  }

  saveSession(): void {
    if (!this.userId || !this.selectedSession || this.isLoading()) return;
    this.store.dispatch(
      AiChatActions.saveSession({
        payload: {
          userId: this.userId,
          targetId: this.selectedSession.id,
          bookmarkType: 'QUERY_SESSION',
        },
      }),
    );
  }

  searchChatSessions(): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (!this.userId) return;
      if (!this.searchTitle.trim()) {
        this.loadChatSessions();
        return;
      }
      this.store.dispatch(
        AiChatActions.searchSessions({
          payload: { userId: this.userId, title: this.searchTitle },
        }),
      );
    }, 300);
  }

  clearSearch(): void {
    this.searchTitle = '';
    this.loadChatSessions();
  }

  selectChatSession(session: ChatSession): void {
    if (this.isLoading()) return;
    this.store.dispatch(AiChatActions.setSelectedSession({ session }));
    this.loadMessages(session.id);
  }

  sendMessage(event?: any): void {
    if (event) event.preventDefault();
    if (
      !this.currentQuestion.trim() ||
      !this.selectedSession ||
      this.isLoading() ||
      !this.userId
    )
      return;
    const question = this.currentQuestion;
    this.currentQuestion = '';
    this.showSuggestedQuestions = false;
    this.suggestedQuestions = [];
    if (this.messageInput)
      this.messageInput.nativeElement.style.height = 'auto';
    this.store.dispatch(AiChatActions.addUserMessage({ content: question }));
    this.store.dispatch(
      AiChatActions.aiConsulting({
        payload: { sessionId: this.selectedSession.id, question },
      }),
    );
  }

  regenerateAnswer(aiMessage: ChatMessage): void {
    if (this.isLoading()) return;

    // Đánh dấu message đang regenerate để hiện spinner trên nút
    this.regeneratingMessageId = aiMessage.id;

    this.store.dispatch(
      AiChatActions.checkAndRegenerate({ aiMessageId: aiMessage.id }),
    );
  }

  // ==================== UI Helpers ====================

  isAnswerLoading(messageId: number): boolean {
    return (
      this.answerLoadingIds.includes(messageId) && !this.answers[messageId]
    );
  }

  getMessageFeedback(messageId: number): boolean | null {
    return this.messageFeedbacks[messageId] ?? null;
  }

  getAnswerForMessage(messageId: number): AiAnswer | null {
    return this.answers[messageId] ?? null;
  }

  getCitationsForAnswer(answer: AiAnswer): Citation[] {
    const aiAnswerId = answer.aiAnswerId ?? answer.id;
    return this.citations[aiAnswerId] ?? [];
  }

  isLoading(): boolean {
    return this.aiConsultingLoading || this.reGenerateLoading;
  }

  // ==================== Feedback ====================

  sendFeedback(message: ChatMessage, isLike: boolean): void {
    if (this.feedbackLoading) return;
    if (this.getMessageFeedback(message.id) === isLike) {
      this.store.dispatch(
        AiChatActions.deleteFeedback({ messageId: message.id }),
      );
      return;
    }
    this.currentFeedbackMessage = message;
    this.feedbackIsLike = isLike;
    this.feedbackComment = '';
    this.showFeedbackModal = true;
  }

  submitFeedback(): void {
    if (!this.currentFeedbackMessage || !this.userId) return;
    this.store.dispatch(
      AiChatActions.createFeedback({
        payload: {
          userId: this.userId,
          messageId: this.currentFeedbackMessage.id,
          comment: this.feedbackComment,
          rating: this.feedbackIsLike ? 5 : 1,
          isLike: this.feedbackIsLike,
        },
      }),
    );
    this.closeFeedbackModal();
  }

  // ==================== Rename ====================

  toggleRenameMode(session: ChatSession, event?: MouseEvent): void {
    if (event) event.stopPropagation();
    if (this.isLoading()) return;
    this.renameMode = true;
    this.sessionToRename = session;
    this.newTitle = session.title;
    setTimeout(() => this.renameInput?.nativeElement?.focus(), 100);
  }

  renameChatSession(): void {
    if (
      !this.sessionToRename ||
      !this.newTitle.trim() ||
      !this.userId ||
      this.isLoading()
    )
      return;
    this.store.dispatch(
      AiChatActions.renameSession({
        payload: {
          userId: this.userId,
          sessionId: this.sessionToRename.id,
          title: this.newTitle.trim(),
        },
      }),
    );
    this.cancelRename();
  }

  cancelRename(): void {
    this.renameMode = false;
    this.sessionToRename = null;
    this.newTitle = '';
  }

  // ==================== Delete ====================

  deleteChatSession(session: ChatSession): void {
    if (this.isLoading()) return;
    this.sessionToDelete = session;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.sessionToDelete || !this.userId || this.isLoading()) return;
    this.store.dispatch(
      AiChatActions.deleteSession({
        payload: { userId: this.userId, sessionId: this.sessionToDelete.id },
      }),
    );
    this.closeDeleteModal();
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.sessionToDelete = null;
  }

  closeFeedbackModal(): void {
    this.showFeedbackModal = false;
    this.currentFeedbackMessage = null;
    this.feedbackComment = '';
  }

  // ==================== Expert Review ====================

  openExpertReviewModal(message: ChatMessage): void {
    if (this.isLoading()) return;
    this.store.dispatch(AiChatActions.openExpertReviewModal({ message }));
  }

  closeExpertReviewModal(): void {
    this.store.dispatch(AiChatActions.closeExpertReviewModal());
  }

  selectRandomExpert(): void {
    if (!this.currentReviewMessage) return;
    this.store.dispatch(AiChatActions.setExpertReviewMode({ mode: 'random' }));
    this.store.dispatch(
      AiChatActions.getRandomExpert({
        payload: { messageId: this.currentReviewMessage.id },
      }),
    );
  }

  showExpertList(): void {
    if (!this.currentReviewMessage) return;
    this.store.dispatch(AiChatActions.setExpertReviewMode({ mode: 'select' }));
    this.store.dispatch(
      AiChatActions.getAllExperts({
        payload: { userRole: 'EXPERT', userStatus: 'ACTIVE' },
      }),
    );
  }

  selectExpert(expert: Expert): void {
    this.store.dispatch(AiChatActions.setSelectedExpert({ expert }));
  }

  confirmSendToExpert(): void {
    if (!this.currentReviewMessage || !this.selectedExpert || !this.userId)
      return;
    this.store.dispatch(
      AiChatActions.createExpertReview({
        payload: {
          messageId: this.currentReviewMessage.id,
          expertId: this.selectedExpert.id,
        },
      }),
    );
  }

  goBackToModeSelection(): void {
    this.store.dispatch(AiChatActions.setExpertReviewMode({ mode: null }));
    this.store.dispatch(AiChatActions.setSelectedExpert({ expert: null }));
  }

  get filteredExperts(): Expert[] {
    if (!this.expertSearchTerm.trim()) return this.experts;
    const term = this.expertSearchTerm.toLowerCase();
    return this.experts.filter(
      (e) =>
        e.fullName.toLowerCase().includes(term) ||
        e.email.toLowerCase().includes(term),
    );
  }

  // ==================== Fullscreen ====================

  toggleFullscreen(): void {
    this.store.dispatch(AiChatActions.toggleFullscreen());
  }

  // ==================== Similar Cases Modal ====================

  openSimilarCasesModal(similarCase: SimilarCase): void {
    this.currentSimilarCase = similarCase; 
    this.similarCasesModalData = {
      title: similarCase.title,
      htmlContent: this.formatSimilarCaseDetail(similarCase),
    };
    this.showSimilarCasesModal = true;
    this.cdr.markForCheck();
  }

  closeSimilarCasesModal(): void {
    this.showSimilarCasesModal = false;
    this.similarCasesModalData = null;
    this.currentSimilarCase = null; 
    this.cdr.markForCheck();
  }

  navigateToSimilarCase(similarCase: SimilarCase): void {
    this.closeSimilarCasesModal();
    // Navigate với query params để màn situation biết case nào cần active
    this.router.navigate(['/user-situation'], {
      queryParams: {
        caseId: similarCase.id,
        caseType: similarCase.type, // 'SCENARIO' hoặc 'PRECEDENT'
      },
    });
  }

  // ==================== Input ====================

  get suggestedCategoryDropdownItems(): { label: string; value: string }[] {
    return [
      { label: 'Tất cả danh mục', value: '' },
      ...this.suggestedQuestionCategories.map((category) => ({
        label: category.name,
        value: String(category.id),
      })),
    ];
  }

  onCategorySuggestedQuestionChange(event: {
    label: string;
    value: string;
  }): void {
    if (this.questionInputBlurTimeout) {
      clearTimeout(this.questionInputBlurTimeout);
      this.questionInputBlurTimeout = null;
    }

    this.selectedSuggestedCategoryLabel = event.label;
    const categoryId = Number(event.value);
    this.selectedSuggestedCategoryId = Number.isNaN(categoryId)
      ? null
      : categoryId;
    this.showSuggestedQuestions = true;

    if (this.currentQuestion.trim()) {
      this.selectedSuggestedCategoryId = null;
      this.selectedSuggestedCategoryLabel = 'Tất cả danh mục';
      this.searchSuggestedQuestions(this.currentQuestion);
      return;
    }
    this.loadSuggestedQuestionsByCategory();
  }

  onQuestionInputChange(value: string): void {
    this.currentQuestion = value;
    if (value.trim()) {
      this.selectedSuggestedCategoryId = null;
      this.selectedSuggestedCategoryLabel = 'Tất cả danh mục';
    }
    this.searchSuggestedQuestions(value);
  }

  onQuestionInputFocus(): void {
    if (this.questionInputBlurTimeout) {
      clearTimeout(this.questionInputBlurTimeout);
      this.questionInputBlurTimeout = null;
    }

    this.showSuggestedQuestions = true;
    if (this.currentQuestion.trim()) {
      this.searchSuggestedQuestions(this.currentQuestion);
      return;
    }
    this.loadSuggestedQuestionsByCategory();
  }

  onQuestionInputBlur(): void {
    this.questionInputBlurTimeout = setTimeout(() => {
      this.showSuggestedQuestions = false;
      this.questionInputBlurTimeout = null;
      this.cdr.markForCheck();
    }, 150);
  }

  openUsageGuideModal(): void {
    this.showUsageGuideModal = true;
    // hide highlight and reset idle timer when user opens guide
    this.showIdleHighlight = false;
    this.resetIdleTimer();
    this.cdr.markForCheck();
  }

  closeUsageGuideModal(): void {
    this.showUsageGuideModal = false;
    this.cdr.markForCheck();
  }

  applySuggestedQuestion(question: string, event?: MouseEvent): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.currentQuestion = question;
    this.showSuggestedQuestions = false;
    this.cdr.markForCheck();
    setTimeout(() => this.messageInput?.nativeElement?.focus(), 0);
  }

  private loadSuggestedQuestionCategories(): void {
    this.suggestedQuestionService.getAllCategories().subscribe({
      next: (res) => {
        this.suggestedQuestionCategories = res?.data || [];
        this.cdr.markForCheck();
      },
      error: () => {
        this.suggestedQuestionCategories = [];
        this.cdr.markForCheck();
      },
    });
  }

  private loadSuggestedQuestionsByCategory(): void {
    const payload: GetSuggestedQuestionListRequest = {};
    if (this.selectedSuggestedCategoryId) {
      payload.categoryId = this.selectedSuggestedCategoryId;
    }

    const requestId = ++this.suggestedRequestId;
    this.suggestedQuestionsLoading = true;
    this.suggestedQuestionService
      .getAllQuestionsByCategoryId(payload)
      .subscribe({
        next: (res) => {
          if (requestId !== this.suggestedRequestId) return;
          this.suggestedQuestions = (res?.data || []).slice(0, 5);
          this.suggestedQuestionsLoading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          if (requestId !== this.suggestedRequestId) return;
          this.suggestedQuestions = [];
          this.suggestedQuestionsLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  private searchSuggestedQuestions(keyword: string): void {
    if (this.suggestQuestionTimeout) clearTimeout(this.suggestQuestionTimeout);

    const normalizedKeyword = keyword.trim();
    if (!normalizedKeyword) {
      this.loadSuggestedQuestionsByCategory();
      return;
    }

    this.suggestQuestionTimeout = setTimeout(() => {
      const requestId = ++this.suggestedRequestId;
      this.suggestedQuestionsLoading = true;
      const payload: SearchSuggestedQuestionRequest = {
        keyword: normalizedKeyword,
        limit: 5,
      };

      this.suggestedQuestionService.searchQuestions(payload).subscribe({
        next: (res) => {
          if (requestId !== this.suggestedRequestId) return;
          this.suggestedQuestions = res?.data || [];
          this.suggestedQuestionsLoading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          if (requestId !== this.suggestedRequestId) return;
          this.suggestedQuestions = [];
          this.suggestedQuestionsLoading = false;
          this.cdr.markForCheck();
        },
      });
    }, 300);
  }

  autoResize(event: any): void {
    const t = event.target;
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, 128) + 'px';
  }

  handleEnter(event: Event): void {
    if (!(event as KeyboardEvent).shiftKey) {
      event.preventDefault();
      this.sendMessage(event);
    }
  }

  sanitizeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  // ==================== Render ====================

  getFormattedMessageContent(message: ChatMessage): SafeHtml {
    if (message.sender === 'USER') {
      return this.sanitizeHtml(this.escapeHtml(message.content));
    }

    const answer = this.getAnswerForMessage(message.id);
    let warningHtml = '';

    // Thêm cảnh báo Owner Data nếu có
    if (this.hasOwnerDataWarning(message.id)) {
      warningHtml = this.getOwnerDataWarningContent();
    }

    if (answer) {
      const answerHtml = this.formatAiAnswer(answer);
      // Kết hợp cảnh báo + nội dung answer
      return this.sanitizeHtml(warningHtml + answerHtml);
    }

    return this.sanitizeHtml(`
    <div style="display:flex;align-items:center;gap:8px;color:#94a3b8;font-size:13px;font-style:italic;padding:4px 0;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        style="animation:spin 1s linear infinite;flex-shrink:0;">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
      Đang tải câu trả lời...
    </div>
    <style>@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}</style>
  `);
  }

  hasOwnerDataWarning(messageId: number): boolean {
    return this.warningOwnerDataMessages[messageId] || false;
  }

  getOwnerDataWarningContent(): string {
    return `
    <div style="margin-bottom: 16px; padding: 14px 16px; background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border-left: 4px solid #f59e0b; border-radius: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <div style="flex-shrink: 0; width: 24px; height: 24px; background: #fef3c7; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.5">
            <path d="M12 8v4M12 16h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div style="flex: 1;">
          <div style="font-weight: 700; color: #92400e; margin-bottom: 6px; font-size: 14px;">Thông báo về nguồn dữ liệu</div>
          <div style="color: #78350f; font-size: 13px; line-height: 1.6;">
            Với câu hỏi của bạn, trong dữ liệu hiện tại của chúng tôi không có, nên chúng tôi sẽ sử dụng dữ liệu từ nguồn bên ngoài. 
            Vui lòng cân nhắc và xem xét kỹ trước khi sử dụng.
          </div>
        </div>
      </div>
    </div>
  `;
  }

  formatAiAnswer(answer: AiAnswer): string {
    if (!answer) return '';
    let html = '';

    const explanation = answer.explanation || (answer as any).analysis || '';
    if (explanation) html += this.formatAnalysis(explanation);

    const similarCases = this.parseSimilarCases(answer.similarCases);
    if (similarCases.length > 0) html += this.formatSimilarCases(similarCases);

    const actionSteps = this.parseActionSteps(answer.actionSteps);
    if (actionSteps.length > 0) html += this.formatActionSteps(actionSteps);

    if (answer.warningNote?.trim())
      html += this.formatWarningNote(answer.warningNote);

    if (answer.expertComment?.trim())
      html += this.formatExpertComment(answer.expertComment);

    const answerCitations = this.getCitationsForAnswer(answer);
    if (answerCitations.length > 0)
      html += this.formatCitations(answerCitations);

    if (answer.warningSimilarCases?.trim()) {
      html += this.formatWarningSimilarCases(answer.warningSimilarCases);
    }

    return html;
  }

  private parseSimilarCases(
    similarCases: string | SimilarCase[],
  ): SimilarCase[] {
    if (!similarCases) return [];
    if (Array.isArray(similarCases)) return similarCases;
    try {
      return JSON.parse(similarCases as string) || [];
    } catch {
      return [];
    }
  }

  private parseActionSteps(actionSteps: string | string[]): string[] {
    if (!actionSteps) return [];

    // Nếu đã là mảng, kiểm tra xem có cần xử lý lại không
    if (Array.isArray(actionSteps)) {
      // Nếu phần tử đầu tiên đã có HTML hoặc không còn dạng "Bước X:" thì trả về nguyên bản
      if (actionSteps.length > 0) {
        const firstStep = actionSteps[0];
        const hasHtml =
          firstStep.includes('<div') || firstStep.includes('display: flex');
        const hasStepPattern = /Bước\s+\d+:/i.test(firstStep);

        // Nếu đã có HTML hoặc không còn dạng "Bước X:" nữa thì coi như đã xử lý xong
        if (hasHtml || !hasStepPattern) {
          return actionSteps;
        }
      }
      // Nếu vẫn còn dạng "Bước X:", xử lý tiếp
      return this.processRawTextSteps(actionSteps.join('\n'));
    }

    // Nếu là string, xử lý trực tiếp
    if (typeof actionSteps === 'string') {
      // Thử parse JSON trước
      try {
        const parsed = JSON.parse(actionSteps);
        if (Array.isArray(parsed)) {
          return this.parseActionSteps(parsed);
        }
      } catch {
        // Không phải JSON, xử lý như text thuần
      }
      return this.processRawTextSteps(actionSteps);
    }

    return [];
  }

  private processRawTextSteps(text: string): string[] {
    if (!text || !text.trim()) return [];

    const steps: string[] = [];
    const lines = text.split('\n');

    let currentStep: string[] = [];
    let currentDetails: string[] = [];
    let inStep = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();

      if (!trimmedLine && !inStep) continue;

      // Kiểm tra có phải là dòng bắt đầu bước mới không (Bước X: hoặc số thứ tự)
      const isStepStart = /^(Bước\s+\d+:|^\d+\.\s*)/i.test(trimmedLine);

      if (isStepStart) {
        // Lưu bước trước đó nếu có
        if (inStep && currentStep.length > 0) {
          let stepContent = currentStep.join(' ').trim();
          if (currentDetails.length > 0) {
            stepContent += '\n' + currentDetails.join('\n');
          }
          steps.push(stepContent);
        }

        // Bắt đầu bước mới
        currentStep = [trimmedLine];
        currentDetails = [];
        inStep = true;
      } else if (inStep && trimmedLine) {
        // Kiểm tra có phải là dòng thông tin phụ không
        const isDetailLine =
          /^(Giấy tờ cần:|Giấy tờ căn:|Cơ quan:|Thời hạn:)/i.test(trimmedLine);

        if (isDetailLine) {
          currentDetails.push(trimmedLine);
        } else {
          // Kiểm tra nếu dòng này bắt đầu bằng khoảng trắng (thụt đầu dòng) thì coi là detail
          const isIndented = line.startsWith('   ') || line.startsWith('\t');
          if (
            isIndented &&
            (trimmedLine.includes('Giấy tờ') ||
              trimmedLine.includes('Cơ quan') ||
              trimmedLine.includes('Thời hạn'))
          ) {
            currentDetails.push(trimmedLine);
          } else {
            // Nếu không, append vào nội dung chính của bước
            const lastIdx = currentStep.length - 1;
            if (lastIdx >= 0) {
              currentStep[lastIdx] = currentStep[lastIdx] + ' ' + trimmedLine;
            } else {
              currentStep.push(trimmedLine);
            }
          }
        }
      } else if (!inStep && trimmedLine) {
        // Trường hợp không có định dạng bước, coi như một bước duy nhất
        currentStep = [trimmedLine];
        inStep = true;
      }
    }

    // Thêm bước cuối cùng
    if (inStep && currentStep.length > 0) {
      let stepContent = currentStep.join(' ').trim();
      if (currentDetails.length > 0) {
        stepContent += '\n' + currentDetails.join('\n');
      }
      steps.push(stepContent);
    }

    // Nếu không tìm thấy bước nào, trả về toàn bộ text
    if (steps.length === 0 && text.trim()) {
      steps.push(text.trim());
    }

    return steps;
  }

  // ==================== Format Methods ====================

  formatAnalysis(text: string): string {
    if (!text) return '';

    // Kiểm tra nếu text đã có HTML (bất kỳ thẻ HTML nào)
    const hasHtml = /<[a-z][\s\S]*>/i.test(text);

    // Nếu đã có HTML, giữ nguyên
    if (hasHtml) {
      return text;
    }

    // Nếu không, format lại với style mới
    const hStyle =
      'color:#1e40af;margin-top:18px;margin-bottom:8px;font-size:15px;font-weight:700;padding-bottom:4px;border-bottom:2px solid #bfdbfe;';

    let formatted = text
      .replace(/TÓM TẮT:/gi, `<h3 style="${hStyle}margin-top:0;">TÓM TẮT</h3>`)
      .replace(/CĂN CỨ PHÁP LÝ:/gi, `<h3 style="${hStyle}">CĂN CỨ PHÁP LÝ</h3>`)
      .replace(
        /PHÂN TÍCH CHI TIẾT:/gi,
        `<h3 style="${hStyle}">PHÂN TÍCH CHI TIẾT</h3>`,
      )
      .replace(/KẾT LUẬN:/gi, `<h3 style="${hStyle}">KẾT LUẬN</h3>`);

    const linesHtml = formatted
      .split('\n')
      .map((line) => {
        const t = line.trim();
        if (!t) return '';
        if (t.startsWith('<h3')) return t;
        return `<p style="margin:8px 0;line-height:1.7;color:#374151;">${t}</p>`;
      })
      .join('');

    return `
    <div style="font-family:'Segoe UI',sans-serif;line-height:1.6;color:#1f2937;">
      <div style="">
        ${linesHtml}
      </div>
    </div>
  `;
  }

  formatSimilarCases(similarCases: SimilarCase[]): string {
    if (!similarCases?.length) return '';

    let html = `
      <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
        <h3 style="color:#1e40af;margin-bottom:14px;font-size:15px;font-weight:700;border-bottom:2px solid #bfdbfe;padding-bottom:6px;">
          TÌNH HUỐNG TƯƠNG TỰ
        </h3>
    `;

    similarCases.forEach((item, index) => {
      const itemId = `sc-${item.id}-${index}`;
      this.similarCasesMap.set(itemId, item);

      html += `
        <div style="margin-bottom:10px;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
          <div class="similar-case-header" data-target="${itemId}"
            style="background:#f8fafc;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;gap:10px;border-bottom:1px solid #e5e7eb;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:0;">
              <span style="font-weight:600;color:#1f2937;font-size:14px;">${this.escapeHtml(item.title)}</span>
              ${this.getTypeBadge(item.type)}
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              ${item.reference ? `<span style="color:#9ca3af;font-size:12px;font-style:italic;">${this.escapeHtml(item.reference)}</span>` : ''}
              <button data-open-case="${itemId}"
                style="background:#3b82f6;color:#fff;border:none;border-radius:6px;padding:4px 12px;font-size:12px;font-weight:600;cursor:pointer;"
                onmouseover="this.style.background='#2563eb'" onmouseout="this.style.background='#3b82f6'">
                Xem chi tiết
              </button>
              <span id="icon-${itemId}" style="color:#3b82f6;font-size:16px;">▶</span>
            </div>
          </div>
          <div id="content-${itemId}" style="display:none;padding:18px;background:#fff;">
            ${this.formatSimilarCaseDetail(item)}
          </div>
        </div>
      `;
    });

    html += `</div>`;
    return html;
  }

  formatWarningSimilarCases(warningText: string): string {
    if (!warningText?.trim()) return '';

    // Kiểm tra nếu text đã có HTML
    const hasHtml = /<[a-z][\s\S]*>/i.test(warningText);

    // Nếu đã có HTML, chỉ thêm wrapper tiêu đề
    if (hasHtml) {
      const hasTitle =
        warningText.includes('CẢNH BÁO') || warningText.includes('LƯU Ý');
      if (!hasTitle) {
        return `
          <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;border-bottom:2px solid #fecaca;padding-bottom:6px;">
              <div style="color:#b91c1c;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 8v4M12 16h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <h3 style="color:#b91c1c;margin:0;font-size:15px;font-weight:700;">
                CẢNH BÁO: TÌNH HUỐNG TƯƠNG TỰ CÓ RỦI RO
              </h3>
            </div>
            <div style="background:#fef2f2;border-left:4px solid #dc2626;padding:16px;border-radius:8px;">
              ${warningText}
            </div>
          </div>
        `;
      }
      return warningText;
    }

    // Format lại nếu chưa có HTML
    const linesHtml = warningText
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return '';

        // Xử lý các dạng bullet points
        if (
          trimmed.startsWith('•') ||
          trimmed.startsWith('-') ||
          trimmed.startsWith('*')
        ) {
          return `
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <div style="color:#dc2626;flex-shrink:0;width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <span style="color:#991b1b;line-height:1.6;">${this.escapeHtml(trimmed.replace(/^[•\-*]\s*/, ''))}</span>
            </div>
          `;
        }

        return `<p style="margin:0 0 8px;color:#991b1b;line-height:1.6;">${this.escapeHtml(trimmed)}</p>`;
      })
      .join('');

    return `
      <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;border-bottom:2px solid #fecaca;padding-bottom:6px;">
          <div style="color:#b91c1c;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 8v4M12 16h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h3 style="color:#b91c1c;margin:0;font-size:15px;font-weight:700;">
            CẢNH BÁO: TÌNH HUỐNG TƯƠNG TỰ CÓ RỦI RO
          </h3>
        </div>
        <div style="background:#fef2f2;border-left:4px solid #dc2626;padding:16px;border-radius:8px;">
          ${linesHtml}
        </div>
      </div>
    `;
  }

  formatActionSteps(steps: string[]): string {
    if (!steps?.length) return '';

    // Kiểm tra nếu steps đã được format HTML hoàn chỉnh
    const firstStep = steps[0];
    const isAlreadyFormatted =
      firstStep &&
      firstStep.includes('display: flex') &&
      firstStep.includes('margin-bottom: 24px');

    if (isAlreadyFormatted) {
      return `
      <div style="margin-top: 28px;">
        <h3 style="color: #1e40af; font-size: 16px; font-weight: 700; margin-bottom: 16px; border-bottom: 2px solid #bfdbfe; padding-bottom: 8px; display: flex; align-items: center; gap: 8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          CÁC BƯỚC THỰC HIỆN
        </h3>
        <div style="background: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
          ${steps.join('')}
        </div>
      </div>
    `;
    }

    // Format từng bước
    const stepsHtml = steps
      .map((step, index) => {
        // Tách nội dung chính và thông tin phụ
        const lines = step.split('\n');
        let mainContent = '';
        let giayTo = '';
        let coQuan = '';
        let thoiHan = '';

        for (const line of lines) {
          const trimmedLine = line.trim();

          if (/^Giấy tờ cần:|^Giấy tờ căn:/i.test(trimmedLine)) {
            giayTo = trimmedLine;
          } else if (/^Cơ quan:/i.test(trimmedLine)) {
            coQuan = trimmedLine;
          } else if (/^Thời hạn:/i.test(trimmedLine)) {
            thoiHan = trimmedLine;
          } else if (trimmedLine) {
            // Loại bỏ prefix "Bước X:" nếu có
            let content = trimmedLine
              .replace(/^(Bước\s+\d+:|^\d+\.\s*)/i, '')
              .trim();
            if (content) {
              mainContent += (mainContent ? ' ' : '') + content;
            }
          }
        }

        // Nếu không có mainContent, dùng toàn bộ step (loại bỏ prefix)
        if (!mainContent) {
          mainContent = step.replace(/^(Bước\s+\d+:|^\d+\.\s*)/i, '').trim();
        }

        // Xóa các dấu ** nếu có
        mainContent = mainContent.replace(/\*\*/g, '');

        // Xây dựng HTML chi tiết
        let detailsHtml = '';
        if (giayTo || coQuan || thoiHan) {
          // Helper để lấy giá trị sạch, trả về null nếu không hợp lệ
          const cleanValue = (raw: string, prefix: RegExp): string | null => {
            const val = raw.replace(prefix, '').trim();
            return !val || val.toLowerCase() === 'null' ? null : val;
          };

          const giayToVal = giayTo
            ? cleanValue(giayTo, /^Giấy tờ cần:|^Giấy tờ căn:/i)
            : null;
          const coQuanVal = coQuan ? cleanValue(coQuan, /^Cơ quan:/i) : null;
          const thoiHanVal = thoiHan
            ? cleanValue(thoiHan, /^Thời hạn:/i)
            : null;

          // Chỉ render nếu có ít nhất 1 giá trị hợp lệ
          if (giayToVal || coQuanVal || thoiHanVal) {
            detailsHtml = `
      <div style="margin-top: 12px; padding: 10px 12px; background: #f8fafc; border-radius: 8px;">
        ${
          giayToVal
            ? `
          <div style="display: flex; margin-bottom: 8px; gap: 8px;">
            <span style="font-weight: 600; color: #3b82f6; min-width: 100px;">Giấy tờ cần:</span>
            <span style="color: #4b5563; flex: 1;">${this.escapeHtml(giayToVal)}</span>
          </div>
        `
            : ''
        }
        ${
          coQuanVal
            ? `
          <div style="display: flex; margin-bottom: 8px; gap: 8px;">
            <span style="font-weight: 600; color: #10b981; min-width: 100px;">Cơ quan:</span>
            <span style="color: #4b5563; flex: 1;">${this.escapeHtml(coQuanVal)}</span>
          </div>
        `
            : ''
        }
        ${
          thoiHanVal
            ? `
          <div style="display: flex; gap: 8px;">
            <span style="font-weight: 600; color: #f59e0b; min-width: 100px;">Thời hạn:</span>
            <span style="color: #4b5563; flex: 1;">${this.escapeHtml(thoiHanVal)}</span>
          </div>
        `
            : ''
        }
      </div>
    `;
          }
        }

        return `
        <div style="display: flex; margin-bottom: 24px; gap: 14px;">
          <div style="background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0; box-shadow: 0 2px 4px rgba(59,130,246,0.2);">
            ${index + 1}
          </div>
          <div style="flex: 1;">
            <div style="color: #1f2937; font-size: 14px; line-height: 1.6; font-weight: 500;">
              ${this.escapeHtml(mainContent)}
            </div>
            ${detailsHtml}
          </div>
        </div>
      `;
      })
      .join('');

    return `
    <div style="margin-top: 28px;">
      <h3 style="color: #1e40af; font-size: 16px; font-weight: 700; margin-bottom: 16px; border-bottom: 2px solid #bfdbfe; padding-bottom: 8px; display: flex; align-items: center; gap: 8px;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
        CÁC BƯỚC THỰC HIỆN
      </h3>
      <div style="background: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
        ${stepsHtml}
      </div>
    </div>
  `;
  }

  formatWarningNote(text: string): string {
    if (!text) return '';

    // Kiểm tra nếu text đã có HTML
    const hasHtml = /<[a-z][\s\S]*>/i.test(text);

    // Nếu đã có HTML, chỉ thêm wrapper tiêu đề nếu chưa có
    if (hasHtml) {
      const hasTitle =
        text.includes('LƯU Ý QUAN TRỌNG') || text.includes('LƯU Ý QUAN TRỌNG');

      if (!hasTitle) {
        return `
        <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
          <h3 style="color:#1e40af;margin-bottom:14px;font-size:15px;font-weight:700;border-bottom:2px solid #bfdbfe;padding-bottom:6px;">
            LƯU Ý QUAN TRỌNG
          </h3>
          <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:8px;">
            ${text}
          </div>
        </div>
      `;
      }
      return text;
    }

    // Format lại nếu chưa có HTML
    const linesHtml = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        if (line.startsWith('•') || line.startsWith('-')) {
          return `<div style="display:flex;gap:8px;margin-bottom:8px;">
        <span style="color:#92400e;flex-shrink:0;">•</span>
        <span style="color:#92400e;line-height:1.6;">${line.replace(/^[•\-]\s*/, '')}</span>
      </div>`;
        }
        return `<p style="margin:0 0 8px;color:#92400e;line-height:1.6;">${line}</p>`;
      })
      .join('');

    return `
    <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
      <h3 style="color:#1e40af;margin-bottom:14px;font-size:15px;font-weight:700;border-bottom:2px solid #bfdbfe;padding-bottom:6px;">
        LƯU Ý QUAN TRỌNG
      </h3>
      <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:8px;">
        ${linesHtml}
      </div>
    </div>
  `;
  }

  formatExpertComment(comment: string): string {
    if (!comment?.trim()) return '';
    return `
      <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
        <h3 style="color:#1e40af;margin-bottom:14px;font-size:15px;font-weight:700;border-bottom:2px solid #bfdbfe;padding-bottom:6px;display:flex;align-items:center;gap:8px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1e40af" stroke-width="2.5" style="flex-shrink:0;">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          NHẬN XÉT CỦA CHUYÊN GIA
        </h3>
        <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:16px;border-radius:8px;">
          <p style="margin:0;color:#166534;line-height:1.7;font-size:14px;">${this.escapeHtml(comment)}</p>
        </div>
      </div>
    `;
  }

  private transformCitationsToHierarchy(
    citations: Citation[],
  ): HierarchicalCitation[] {
    const hierarchyMap = new Map<string, HierarchicalCitation>();

    for (const citation of citations) {
      if (!citation.legalArticleNumber) continue;

      // Parse clause number
      const parsed = this.parseClauseNumber(citation.legalClauseNumber);

      // Key cho document
      const docKey =
        citation.documentCode || citation.documentTitle || 'default';

      if (!hierarchyMap.has(docKey)) {
        hierarchyMap.set(docKey, {
          documentTitle: citation.documentTitle || 'Văn bản pháp luật',
          documentCode: citation.documentCode || '',
          documentType: citation.documentType || '',
          articles: [],
        });
      }

      const hierarchy = hierarchyMap.get(docKey)!;

      // Tìm hoặc tạo article
      let article = hierarchy.articles.find(
        (a) => a.articleNumber === citation.legalArticleNumber,
      );
      if (!article) {
        article = {
          articleNumber: citation.legalArticleNumber,
          articleQuote: null, // Không gán mặc định
          clauses: [],
        };
        hierarchy.articles.push(article);
      }

      // Nếu không có clauseNumber (null) -> đây là quote của cả Điều
      if (!citation.legalClauseNumber || citation.legalClauseNumber === '') {
        if (!article.articleQuote) {
          article.articleQuote = citation.quote;
        }
        continue;
      }

      // Nếu có clauseNumber
      const { clauseNumber, pointNumber } = parsed;

      if (clauseNumber) {
        // Tìm hoặc tạo clause
        let clause = article.clauses.find(
          (c) => c.clauseNumber === clauseNumber,
        );
        if (!clause) {
          clause = {
            clauseNumber: clauseNumber,
            clauseQuote: null,
            points: [],
          };
          article.clauses.push(clause);
        }

        // Nếu có pointNumber -> đây là điểm
        if (pointNumber) {
          // Chỉ thêm nếu chưa tồn tại
          const pointExists = clause.points.some(
            (p) => p.pointNumber === pointNumber,
          );
          if (!pointExists) {
            clause.points.push({
              pointNumber: pointNumber,
              quote: citation.quote,
            });
          }
        }
        // Nếu không có pointNumber -> đây là quote của khoản
        else if (!clause.clauseQuote) {
          clause.clauseQuote = citation.quote;
        }
      }
    }

    // Sắp xếp articles theo số điều tăng dần
    for (const doc of hierarchyMap.values()) {
      doc.articles.sort((a, b) => a.articleNumber - b.articleNumber);
      for (const article of doc.articles) {
        article.clauses.sort((a, b) => {
          const aNum = parseInt(a.clauseNumber) || 0;
          const bNum = parseInt(b.clauseNumber) || 0;
          return aNum - bNum;
        });
        for (const clause of article.clauses) {
          clause.points.sort((a, b) =>
            a.pointNumber.localeCompare(b.pointNumber),
          );
        }
      }
    }

    return Array.from(hierarchyMap.values());
  }

  private parseClauseNumber(clauseNumber: string | null): {
    clauseNumber: string | null;
    pointNumber: string | null;
  } {
    if (!clauseNumber) return { clauseNumber: null, pointNumber: null };

    const clauseStr = clauseNumber.toString();

    // Xử lý dạng "2", "2.a", "2.1", "2.đ", "2.a.1"
    if (clauseStr.includes('.')) {
      const parts = clauseStr.split('.');
      return {
        clauseNumber: parts[0],
        pointNumber: parts.slice(1).join('.'),
      };
    }

    return { clauseNumber: clauseStr, pointNumber: null };
  }

  formatCitations(citations: Citation[]): string {
    if (!citations?.length) return '';

    const hierarchical = this.transformCitationsToHierarchy(citations);

    if (hierarchical.length === 0) return '';

    const documentsHtml = hierarchical
      .map((doc) => this.formatDocumentCitation(doc))
      .join('');

    return `
    <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
      <h3 style="color:#1e40af;margin-bottom:14px;font-size:15px;font-weight:700;border-bottom:2px solid #bfdbfe;padding-bottom:6px;display:flex;align-items:center;gap:8px;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1e40af" stroke-width="2.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        TRÍCH DẪN PHÁP LÝ
      </h3>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${documentsHtml}
      </div>
    </div>
  `;
  }

  private formatDocumentCitation(doc: HierarchicalCitation): string {
    let docTypeVI = '';
    if (doc.documentType === 'LAW') docTypeVI = 'Luật';
    else if (doc.documentType === 'DECREE') docTypeVI = 'Nghị định';
    else if (doc.documentType === 'CIRCULAR') docTypeVI = 'Thông tư';

    // Document type badge
    const docTypeBadge = docTypeVI
      ? `<span style="background:#e0e7ff;color:#3730a3;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;margin-left:12px;">${docTypeVI}</span>`
      : '';

    const articlesHtml = doc.articles
      .map((article) => this.formatArticleCitation(article))
      .join('');

    return `
    <div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
      <div style="background:linear-gradient(135deg, #1e3a5f 0%, #1e40af 100%);padding:14px 20px;border-bottom:1px solid #2d4a8c;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <path d="M4 4h16v16H4z"/>
            <path d="M8 8h8M8 12h6M8 16h4"/>
          </svg>
          <span style="font-weight:700;color:white;font-size:14px;">${this.escapeHtml(doc.documentTitle)}</span>
          ${doc.documentCode ? `<span style="color:#94a3b8;font-size:12px;">(${this.escapeHtml(doc.documentCode)})</span>` : ''}
          ${docTypeBadge}
        </div>
      </div>
      <div style="padding:16px 20px;background:#fafcff;">
        ${articlesHtml}
      </div>
    </div>
  `;
  }

  private formatArticleCitation(article: ArticleCitation): string {
    const clausesHtml = article.clauses
      .map((clause) => this.formatClauseCitation(clause))
      .join('');

    return `
    <div style="margin-bottom:20px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
        <div style="background:#dbeafe;padding:6px 16px;border-radius:20px;display:inline-flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" stroke-width="2.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
          </svg>
          <span style="font-weight:700;color:#1d4ed8;font-size:14px;">Điều ${article.articleNumber}</span>
        </div>
      </div>
      
      ${
        article.articleQuote
          ? `
        <blockquote style="margin:0 0 12px 0;padding:10px 16px;background:#eff6ff;border-left:3px solid #3b82f6;border-radius:6px;color:#1e3a5f;line-height:1.6;">
          "${this.renderQuoteContent(article.articleQuote)}"
        </blockquote>
      `
          : ''
      }
      
      ${
        clausesHtml
          ? `
        <div style="margin-left:20px;border-left:2px solid #e2e8f0;padding-left:20px;">
          ${clausesHtml}
        </div>
      `
          : ''
      }
    </div>
  `;
  }

  private formatClauseCitation(clause: ClauseCitation): string {
    const pointsHtml = clause.points
      .map((point) => this.formatPointCitation(point))
      .join('');

    // Nếu có cả clauseQuote và points thì hiển thị clauseQuote
    // Nếu chỉ có points thì không hiển thị clauseQuote riêng

    return `
    <div style="margin-bottom:16px;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <span style="background:#ede9fe;padding:4px 12px;border-radius:16px;font-weight:600;color:#6d28d9">
          Khoản ${clause.clauseNumber}
        </span>
      </div>
      
      ${
        clause.clauseQuote && clause.points.length > 0
          ? `
        <blockquote style="margin:0 0 10px 0;padding:8px 14px;background:#fefce8;border-left:3px solid #eab308;border-radius:6px;color:#854d0e;line-height:1.6;">
          "${this.renderQuoteContent(clause.clauseQuote)}"
        </blockquote>
      `
          : clause.clauseQuote && clause.points.length === 0
            ? `
        <blockquote style="margin:0 0 10px 0;padding:8px 14px;background:#f0fdf4;border-left:3px solid #22c55e;border-radius:6px;color:#166534;line-height:1.6;">
          "${this.renderQuoteContent(clause.clauseQuote)}"
        </blockquote>
      `
            : ''
      }
      
      ${
        pointsHtml
          ? `
        <div style="margin-left:16px;border-left:1px dashed #d1d5db;padding-left:16px;">
          ${pointsHtml}
        </div>
      `
          : ''
      }
    </div>
  `;
  }

  private formatPointCitation(point: PointCitation): string {
    return `
  <div style="margin-bottom:12px;display:flex;gap:10px;">
    <div style="flex-shrink:0;">
      <span style="background:#f3e8ff;padding:2px 10px;border-radius:14px;font-weight:600;color:#9333ea">
        Điểm ${point.pointNumber}
      </span>
    </div>
    <div style="margin:0;color:#4b5563;line-height:1.5;flex:1;overflow-x:auto;">
      ${this.renderQuoteContent(point.quote)}
    </div>
  </div>
`;
  }

  private formatSimilarCaseDetail(item: SimilarCase): string {
    let html = `<div style="font-family:'Segoe UI',sans-serif;line-height:1.6;color:#1f2937;">`;

    if (item.description) {
      html += `<div style="margin-bottom:16px;">
        <h4 style="color:#1e40af;margin:0 0 8px;font-size:14px;font-weight:600;">Mô tả tình huống:</h4>
        <div style="background:#f8fafc;padding:14px;border-radius:8px;color:#374151;">${item.description}</div>
      </div>`;
    }
    if (item.analysis) {
      html += `<div style="margin-bottom:16px;">
        <h4 style="color:#1e40af;margin:0 0 8px;font-size:14px;font-weight:600;">Phân tích pháp lý:</h4>
        <div style="background:#ecfdf5;padding:14px;border-radius:8px;border-left:4px solid #10b981;color:#374151;">${item.analysis}</div>
      </div>`;
    }
    if (item.answer) {
      html += `<div style="margin-bottom:16px;">
        <h4 style="color:#1e40af;margin:0 0 8px;font-size:14px;font-weight:600;">Kết quả / Giải pháp:</h4>
        <div style="background:#fffbeb;padding:14px;border-radius:8px;border-left:4px solid #f59e0b;color:#374151;">${item.answer}</div>
      </div>`;
    }

    html += `</div>`;
    return html;
  }

  private getRelevanceBadge(relevance: string): string {
    const map: Record<string, { bg: string; color: string; label: string }> = {
      CAO: { bg: '#fee2e2', color: '#b91c1c', label: 'LIÊN QUAN CAO' },
      'TRUNG BÌNH': { bg: '#fef3c7', color: '#b45309', label: 'TRUNG BÌNH' },
      THẤP: { bg: '#d1fae5', color: '#065f46', label: 'THẤP' },
    };
    const s = map[(relevance || '').toUpperCase()] || {
      bg: '#f3f4f6',
      color: '#6b7280',
      label: relevance || 'N/A',
    };
    return `<span style="background:${s.bg};color:${s.color};padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;">${s.label}</span>`;
  }

  private getTypeBadge(type: string): string {
    if (type === 'SCENARIO')
      return `<span style="background:#dbeafe;color:#1d4ed8;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;">TÌNH HUỐNG</span>`;
    if (type === 'PRECEDENT')
      return `<span style="background:#ede9fe;color:#6d28d9;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;">ÁN LỆ</span>`;
    return '';
  }

  private escapeHtml(text: string): string {
    if (!text) return '';
    return (
      text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        // restore <br/> sau khi escape
        .replace(/&lt;br\s*\/?&gt;/gi, '<br/>')
    );
  }

  private renderQuoteContent(text: string): string {
    if (!text) return '';
    // Nếu đã chứa HTML (như <table>), render trực tiếp không escape
    const hasHtml = /<(table|tr|td|th|div|span|p|br)[^>]*>/i.test(text);
    if (hasHtml) return text;
    return this.escapeHtml(text);
  }

  // ==================== Display Helpers ====================

  hasWarning(messageId: number): boolean {
    return this.warningMessages[messageId] || false;
  }

  sessionHasWarning(sessionId: number): boolean {
    return this.warningSessions[sessionId] || false;
  }

  getComplexityClass(level: string): string {
    const map: Record<string, string> = {
      LOW: 'bg-green-50 text-green-700 border-green-200',
      MEDIUM: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      HIGH: 'bg-red-50 text-red-700 border-red-200',
    };
    return map[level] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getComplexityLabel(level: string): string {
    const map: Record<string, string> = {
      LOW: 'Đơn giản',
      MEDIUM: 'Trung bình',
      HIGH: 'Phức tạp',
    };
    return map[level] || level;
  }

  formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatDateTime(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTo({
          top: this.messagesContainer.nativeElement.scrollHeight,
          behavior: 'smooth',
        });
      }
    } catch {}
  }

  checkMobileScreen(): void {
    this.isMobileFullscreen = window.innerWidth < 1024;
    if (!this.isMobileFullscreen) {
      this.closeMobileSidebar();
    }
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
    if (this.mobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
    document.body.style.overflow = '';
  }

  goToHome(): void {
    // Chuyển hướng về trang chủ
    this.router.navigate(['/user-home']);
  }
}
