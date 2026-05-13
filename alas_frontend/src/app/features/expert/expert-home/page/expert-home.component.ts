// expert-home.component.ts
import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
} from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Observable, Subject, of } from 'rxjs';
import {
  takeUntil,
  catchError,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs/operators';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';
import {
  SkeletonPageHeaderComponent,
  SkeletonStatCardsComponent,
  SkeletonListItemsComponent,
  SkeletonDetailContentComponent,
} from '@shared/components/skeleton';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import * as LegalCaseManagementActions from '@features/expert/legal-case-management/store/legal-case-management.action';
import {
  selectLegalScenarios,
  selectPageInfo,
} from '@features/expert/legal-case-management/store/legal-case-management.selector';

// Services
import { NotificationService } from '@features/notification/services/notification.service';
import { LegalDocumentService } from '@features/legal/services/legal-document.service';
import { ExpertReviewService } from '@features/expert/service/expert-review.service';

// Models
import {
  LegalScenario,
  SubmitScenarioRequest,
  AssignScenarioToAIRequest,
  UnAssignScenarioToAIRequest,
} from '@features/models/legal-scenario.model';
import { Notification } from '@features/models/notification.model';
import { LegalDocument } from '@features/models/legal-document.model';
import { FilterLegalDocumentRequest } from '@features/models/legal-document.model';
import { selectSubmitLoading } from '@features/expert/legal-case-management/store/legal-case-management.selector';
import { ApiResponse } from '@shared/models/api-response.model';
import { ScenarioStatus } from '@shared/enums/legal-scenario.enum';
import { DocumentStatus } from '@shared/enums/document.enum';
import {
  ExpertReview,
  ExpertReviewStatistics,
  SimilarCaseWithStatus,
  UpdateExpertReviewRequest,
} from '@features/models/expert-review.model';

// Store selectors for expert review
import * as ExpertReviewSelectors from '@features/expert/expert-review/store/expert-review.selector';
import * as ExpertReviewActions from '@features/expert/expert-review/store/expert-review.action';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  FileText,
  Scale,
  Gavel,
  BookOpen,
  Shield,
  AlertCircle,
  Calendar,
  List,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  Database,
  ChevronRight,
  Zap,
  Search,
  UserCheck,
  Server,
  MessageSquare,
  ExternalLink,
  Key,
  Users2,
  FileBarChart,
  Code,
  Filter,
  GraduationCap,
  TestTube,
  Book,
  History,
  MessageCircle,
  FileOutput,
  Cloud,
  Building,
  FileCode,
  ShieldAlert,
  Lock,
  Eye,
  Users,
  Globe,
  ShieldCheck,
  BarChart,
  Archive,
  Cpu,
  Download,
  Plus,
  Edit2,
  Send,
  Link2,
  Tags,
  Bot,
  Award,
  Star,
  X,
  BadgeCheck,
  Folder,
  Activity,
  FilePlus,
  Library,
  BarChart3,
  MessageSquare as MessageSquareIcon,
  User,
  BookOpen as BookOpenIcon,
  Search as SearchIcon,
  Link2 as Link2Icon,
  Tags as TagsIcon,
  Clock as ClockIcon,
  CheckCircle as CheckCircleIcon,
  AlertCircle as AlertCircleIcon,
  Bot as BotIcon,
  Scale as ScaleIcon,
  FileText as FileTextIcon,
  ArrowRight,
  MessageCircle as MessageCircleIcon,
  FileCheck,
  FileX,
  FileClock,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  Mail as MailIcon,
  Eye as EyeIcon,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
  RotateCcw,
} from 'lucide-angular';

@Component({
  selector: 'app-expert-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    SkeletonPageHeaderComponent,
    SkeletonStatCardsComponent,
    SkeletonListItemsComponent,
    SkeletonDetailContentComponent,
  ],
  templateUrl: './expert-home.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        FileText,
        Scale,
        Gavel,
        BookOpen,
        Shield,
        AlertCircle,
        Calendar,
        List,
        ChevronDown,
        Mail,
        Phone,
        MapPin,
        Clock,
        CheckCircle,
        Database,
        ChevronRight,
        Zap,
        Search,
        UserCheck,
        Server,
        MessageSquare,
        ExternalLink,
        Key,
        Users2,
        FileBarChart,
        Code,
        Filter,
        GraduationCap,
        TestTube,
        Book,
        History,
        MessageCircle,
        FileOutput,
        Cloud,
        X,
        Building,
        FileCode,
        ShieldAlert,
        Lock,
        Eye,
        Users,
        Globe,
        ShieldCheck,
        BarChart,
        Archive,
        Cpu,
        Download,
        Plus,
        Edit2,
        Send,
        Link2,
        Tags,
        Bot,
        Award,
        Star,
        BadgeCheck,
        Folder,
        Activity,
        FilePlus,
        Library,
        BarChart3,
        MessageSquareIcon,
        User,
        BookOpenIcon,
        SearchIcon,
        Link2Icon,
        TagsIcon,
        ClockIcon,
        CheckCircleIcon,
        AlertCircleIcon,
        BotIcon,
        ScaleIcon,
        FileTextIcon,
        ArrowRight,
        MessageCircleIcon,
        FileCheck,
        FileX,
        FileClock,
        ThumbsUp,
        ThumbsDown,
        HelpCircle,
        MailIcon,
        EyeIcon,
        CheckCircle2,
        XCircle,
        AlertTriangle,
        Info,
        Loader2,
        RotateCcw,
      }),
    },
  ],
})
export class ExpertHomeComponent implements OnInit, OnDestroy {
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  myPage$!: Observable<any>;

  expertName = '';
  userId: number | null = null;
  selectedScenario: LegalScenario | null = null;
  scenarioSearchTerm = '';
  legalSearchTerm = '';

  myScenarios: LegalScenario[] = [];
  filteredMyScenarios: LegalScenario[] = [];

  // AI Review Queue - chỉ hiển thị danh sách, không chi tiết
  pendingReviews: ExpertReview[] = [];
  allReviews: ExpertReview[] = [];
  reviewStatistics: ExpertReviewStatistics | null = null;
  loadingReviews = false;
  totalReviewsCount = 0;

  recentNotifications: Notification[] = [];
  recentLegalDocs: LegalDocument[] = [];
  allValidLegalDocs: LegalDocument[] = [];

  // Statistics
  totalScenarios = 0;
  totalDocuments = 0;

  // Submit modal
  showSubmitModal = false;
  scenarioToSubmit: LegalScenario | null = null;

  // Assign AI modal
  showAssignAIModal = false;
  scenarioToAssignAI: LegalScenario | null = null;
  assignAIAction: 'assign' | 'unassign' = 'assign';
  reasonForCancelling = '';

  submitLoading$!: Observable<boolean>;

  private destroy$ = new Subject<void>();
  private actions$ = inject(Actions);

  private notificationService = inject(NotificationService);
  private legalDocumentService = inject(LegalDocumentService);
  private expertReviewService = inject(ExpertReviewService);
  private store = inject(Store);
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    this.loading$ = new Observable<boolean>();
    this.error$ = new Observable<string | null>();
  }

  ngOnInit(): void {
    this.submitLoading$ = this.store.select(selectSubmitLoading);

    // Get current user ID and name
    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        if (user?.id) {
          this.userId = user.id;
          this.expertName = user.fullName || 'Chuyên gia';

          this.loadMyScenarios();
          this.loadTopNotifications();
          this.loadAllValidLegalDocs();
          this.loadAIReviews();
        }
      });

    // Subscribe to my scenarios data
    this.store
      .select(selectLegalScenarios)
      .pipe(takeUntil(this.destroy$))
      .subscribe((scenarios) => {
        if (scenarios && scenarios.length > 0) {
          this.myScenarios = scenarios;
          this.filteredMyScenarios = [...this.myScenarios];
          this.totalScenarios = scenarios.length;
        } else {
          this.myScenarios = [];
          this.filteredMyScenarios = [];
        }
      });

    this.myPage$ = this.store.select(selectPageInfo);

    // Subscribe to AI reviews from store
    this.store
      .select(ExpertReviewSelectors.selectReviews)
      .pipe(takeUntil(this.destroy$))
      .subscribe((reviews) => {
        if (reviews) {
          this.allReviews = reviews;
          this.pendingReviews = reviews.filter(
            (review) => review.status === 'PENDING',
          );
          this.totalReviewsCount = reviews.length;
          this.cdr.markForCheck();
        }
      });

    this.store
      .select(ExpertReviewSelectors.selectStatistics)
      .pipe(takeUntil(this.destroy$))
      .subscribe((statistics) => {
        if (statistics) {
          this.reviewStatistics = statistics;
          this.cdr.markForCheck();
        }
      });

    // After submit success → reload scenarios
    this.actions$
      .pipe(
        ofType(LegalCaseManagementActions.submitScenarioSuccess),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.loadMyScenarios();
        this.selectedScenario = null;
      });

    // After assign AI success → reload scenarios
    this.actions$
      .pipe(
        ofType(LegalCaseManagementActions.assignScenarioToAISuccess),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.loadMyScenarios();
        this.selectedScenario = null;
      });

    // After unassign AI success → reload scenarios
    this.actions$
      .pipe(
        ofType(LegalCaseManagementActions.unAssignScenarioToAISuccess),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.loadMyScenarios();
        this.selectedScenario = null;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.body.style.overflow = 'auto';
  }

  private loadMyScenarios(): void {
    if (this.userId) {
      this.store.dispatch(
        LegalCaseManagementActions.getAllLegalScenariosByUser({
          payload: {
            id: this.userId,
            page: 0,
            size: 10,
          },
        }),
      );
    }
  }

  private loadAIReviews(): void {
    if (!this.userId) return;

    this.loadingReviews = true;

    this.store.dispatch(
      ExpertReviewActions.loadReviews({
        userId: this.userId,
        page: 0,
        size: 10,
      }),
    );

    this.store.dispatch(
      ExpertReviewActions.loadStatistics({ expertId: this.userId }),
    );

    this.expertReviewService
      .getAllByExpert(this.userId, 0, 10)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Error loading AI reviews:', error);
          this.loadingReviews = false;
          return of(null);
        }),
      )
      .subscribe((response) => {
        this.loadingReviews = false;
        if (response?.status === 'SUCCESS' && response?.data) {
          this.allReviews = response.data.content || [];
          this.pendingReviews = this.allReviews.filter(
            (r) => r.status === 'PENDING',
          );
          this.totalReviewsCount = this.allReviews.length;
          this.cdr.markForCheck();
        }
      });
  }

  private loadTopNotifications(): void {
    if (this.userId) {
      this.notificationService
        .getTop5NewestNotificationsByUser({ userId: this.userId })
        .pipe(
          takeUntil(this.destroy$),
          catchError((error) => {
            console.error('Error loading notifications:', error);
            return of({ status: 'ERROR', data: [] });
          }),
        )
        .subscribe((response: ApiResponse<Notification[]>) => {
          if (response?.status === 'SUCCESS' && response?.data) {
            this.recentNotifications = response.data;
            this.cdr.markForCheck();
          }
        });
    }
  }

  private loadAllValidLegalDocs(): void {
    this.legalDocumentService
      .getLegalDocumentsByStatus('VALID', 0, 100)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Error loading legal documents:', error);
          return of(null);
        }),
      )
      .subscribe((page) => {
        if (page) {
          this.allValidLegalDocs = page.content;
          this.recentLegalDocs = page.content.slice(0, 4);
          this.totalDocuments = page.totalElements;
          this.cdr.markForCheck();
        }
      });
  }

  loadScenarioDetail(scenarioId: number): void {
    const found = this.myScenarios.find((s) => s.id === scenarioId);
    if (found) {
      this.selectedScenario = found;
    }
  }

  searchLegalDocuments(): void {
    if (!this.legalSearchTerm) {
      this.recentLegalDocs = this.allValidLegalDocs.slice(0, 4);
      return;
    }

    const searchRequest: FilterLegalDocumentRequest = {
      documentCode: this.legalSearchTerm.includes('NĐ') ? 'NĐ' : null,
      documentType: null,
      effectiveDate: null,
      expiredDate: null,
      issueDate: null,
      issuingBody: null,
      documentStatus: 'VALID' as DocumentStatus,
      title: this.legalSearchTerm,
      page: 0,
      size: 4,
    };

    this.legalDocumentService
      .filterLegalDocument(searchRequest)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Error searching documents:', error);
          return of(null);
        }),
      )
      .subscribe((response) => {
        if (response?.status === 'SUCCESS' && response?.data) {
          this.recentLegalDocs = response.data.content.slice(0, 4);
          this.cdr.markForCheck();
        }
      });
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  /**
   * Chuyển đến trang expert-review và mở modal detail của review được chọn
   * Sử dụng state để truyền reviewId và cờ mở modal
   */
  navigateToReviewDetail(review: ExpertReview): void {
    this.router.navigate(['/expert/review-ai'], {
      queryParams: {
        openDetailModal: 'true',
        reviewId: review.id,
      },
    });
  }

  selectScenario(scenario: LegalScenario): void {
    this.loadScenarioDetail(scenario.id);
    setTimeout(() => {
      const element = document.querySelector(
        '.bg-gradient-to-r.from-indigo-600',
      );
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  editScenario(scenario: LegalScenario): void {
    this.router.navigate(['/legal-case-management', scenario.id], {
      queryParams: { edit: true },
    });
  }

  submitForReview(scenario: LegalScenario): void {
    this.scenarioToSubmit = scenario;
    this.showSubmitModal = true;
  }

  confirmSubmit(): void {
    if (this.scenarioToSubmit && this.userId) {
      const payload: SubmitScenarioRequest = {
        scenarioId: this.scenarioToSubmit.id,
        userId: this.userId,
      };
      this.store.dispatch(
        LegalCaseManagementActions.submitScenario({ payload }),
      );
      this.closeSubmitModal();
    }
  }

  closeSubmitModal(): void {
    this.showSubmitModal = false;
    this.scenarioToSubmit = null;
  }

  linkLegalDocuments(scenario: LegalScenario): void {
    this.router.navigate(['/legal-case-management/new'], {
      queryParams: { scenarioId: scenario.id, step: 2 },
    });
  }

  assignScenarioToAIAction(
    action: 'assign' | 'unassign',
    scenario: LegalScenario,
  ): void {
    this.scenarioToAssignAI = scenario;
    this.assignAIAction = action;
    this.reasonForCancelling = '';
    this.showAssignAIModal = true;
  }

  confirmAssignAI(): void {
    if (!this.scenarioToAssignAI || !this.userId) return;

    if (this.assignAIAction === 'assign') {
      const payload: AssignScenarioToAIRequest = {
        userId: this.userId,
        scenarioId: this.scenarioToAssignAI.id,
      };
      this.store.dispatch(
        LegalCaseManagementActions.assignScenarioToAI({ payload }),
      );
    } else {
      const payload: UnAssignScenarioToAIRequest = {
        userId: this.userId,
        scenarioId: this.scenarioToAssignAI.id,
        reasonForCancelling: this.reasonForCancelling.trim(),
      };
      this.store.dispatch(
        LegalCaseManagementActions.unAssignScenarioToAI({ payload }),
      );
    }
    this.closeAssignAIModal();
  }

  closeAssignAIModal(): void {
    this.showAssignAIModal = false;
    this.scenarioToAssignAI = null;
    this.reasonForCancelling = '';
  }

  // ==================== UI HELPER METHODS ====================

  filterMyScenarios(): void {
    if (!this.scenarioSearchTerm) {
      this.filteredMyScenarios = [...this.myScenarios];
    } else {
      const term = this.scenarioSearchTerm.toLowerCase();
      this.filteredMyScenarios = this.myScenarios.filter(
        (scenario) =>
          scenario.title?.toLowerCase().includes(term) ||
          scenario.summary?.toLowerCase().includes(term) ||
          scenario.category?.toLowerCase().includes(term),
      );
    }
  }

  getScenarioIcon(category: string): string {
    const icons: Record<string, string> = {
      LAO_DONG: 'gavel',
      THUE: 'file-bar-chart',
      BAO_HIEM: 'shield',
      DOANH_NGHIEP: 'building',
      DAN_SU: 'scale',
    };
    return icons[category] || 'file-text';
  }

  getScenarioStatusBadge(status: ScenarioStatus): string {
    const badges: Record<ScenarioStatus, string> = {
      DRAFT: 'bg-gray-100 text-gray-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      VALID: 'bg-green-100 text-green-800',
      INVALID: 'bg-red-100 text-red-800',
      DELETED: 'bg-gray-100 text-gray-500 line-through',
      PENDING_DELETE: 'bg-pink-100 text-pink-800',
      PENDING_UNASSIGN: 'bg-violet-100 text-violet-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  }

  getScenarioStatusText(status: ScenarioStatus): string {
    const texts: Record<ScenarioStatus, string> = {
      DRAFT: 'Bản nháp',
      PENDING: 'Chờ duyệt',
      VALID: 'Hợp lệ',
      INVALID: 'Không hợp lệ',
      DELETED: 'Đã xóa',
      PENDING_DELETE: 'Chờ xóa',
      PENDING_UNASSIGN: 'Chờ hủy gán',
    };
    return texts[status] || status;
  }

  shouldShowEditButton(status: ScenarioStatus): boolean {
    return status === 'DRAFT' || status === 'INVALID';
  }

  shouldShowLinkButton(status: ScenarioStatus): boolean {
    return (
      (status === 'DRAFT' || status === 'INVALID') &&
      this.selectedScenario?.relatedLaws?.length === 0
    );
  }

  shouldShowSubmitButton(status: ScenarioStatus): boolean {
    return status === 'DRAFT' || status === 'INVALID';
  }

  shouldShowAssignToAIButton(scenario: LegalScenario): boolean {
    return scenario.scenarioStatus === 'VALID' && !scenario.assignedToAi;
  }

  shouldShowUnassignFromAIButton(scenario: LegalScenario): boolean {
    return scenario.scenarioStatus === 'VALID' && scenario.assignedToAi;
  }

  getNotificationIcon(type: string): string {
    const icons: Record<string, string> = {
      SCENARIO_CREATED: 'file-plus',
      SCENARIO_SUBMITTED: 'send',
      SCENARIO_AI_COMPLETED: 'bot',
      AI_ANSWER_READY: 'message-circle',
      AI_ANSWER_FEEDBACK_RECEIVED: 'thumbs-up',
    };
    return icons[type] || 'info';
  }

  getNotificationIconBg(type: string): string {
    const bgColors: Record<string, string> = {
      SCENARIO_CREATED: 'bg-green-100',
      SCENARIO_SUBMITTED: 'bg-blue-100',
      SCENARIO_AI_COMPLETED: 'bg-purple-100',
      AI_ANSWER_READY: 'bg-indigo-100',
      AI_ANSWER_FEEDBACK_RECEIVED: 'bg-emerald-100',
    };
    return bgColors[type] || 'bg-gray-100';
  }

  getNotificationIconColor(type: string): string {
    const colors: Record<string, string> = {
      SCENARIO_CREATED: 'text-green-600',
      SCENARIO_SUBMITTED: 'text-blue-600',
      SCENARIO_AI_COMPLETED: 'text-purple-600',
      AI_ANSWER_READY: 'text-indigo-600',
      AI_ANSWER_FEEDBACK_RECEIVED: 'text-emerald-600',
    };
    return colors[type] || 'text-gray-600';
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      REVIEWED: 'bg-green-50 text-green-700 border-green-200',
    };
    return map[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'Chờ xử lý',
      REVIEWED: 'Đã xem xét',
    };
    return map[status] || status;
  }

  formatDate(date: string | null): string {
    if (!date) return '';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;

    return d.toLocaleDateString('vi-VN');
  }

  getInitials(name: string): string {
    if (!name) return '';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  viewDocument(doc: LegalDocument): void {
    this.router.navigate(['/legalDocumentDetail', doc.id]);
  }

  navigateToNotification(notification: Notification): void {
    if (notification.redirectUrl) {
      this.router.navigate([notification.redirectUrl]);
    }
  }

  viewLawDetail(law: any): void {
    if (law.documentId) {
      this.router.navigate(['/legalDocumentDetail', law.documentId]);
    }
  }

  getPendingCountScenario(): number {
    return this.myScenarios.filter((s) => s.scenarioStatus === 'PENDING')
      .length;
  }
}
