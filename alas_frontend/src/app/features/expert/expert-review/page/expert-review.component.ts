import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import {
  TableComponent,
  TableColumn,
} from '@shared/components/table/table.component';
import { HoverTooltipComponent } from '@shared/components/hover-tooltip/hover-tooltip.component';
import {
  SkeletonStatCardsComponent,
  SkeletonTableComponent,
} from '@shared/components/skeleton';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Scale,
  Search,
  Plus,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  X,
  Send,
  FileText,
  BookOpen,
  Database,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FilePlus,
  Home,
  ShieldCheck,
  ShieldAlert,
  Link2,
  Filter,
  Hash,
  Tag,
  Star,
  List,
  Calendar,
  PlusCircle,
  Loader2,
  MessageSquare,
  Cpu,
  MessageCircle,
  Lock,
  ThumbsUp,
  AlertTriangle,
  Info,
  RotateCcw,
  Edit2,
  Building,
  Check,
  Clock1,
} from 'lucide-angular';

import * as ExpertReviewActions from '../store/expert-review.action';
import {
  selectReviews,
  selectDetail,
  selectStatistics,
  selectPageInfo,
  selectLoading,
  selectLoadingDetail,
  selectLoadingStatistics,
  selectUpdating,
  selectError,
  selectDetailError,
  selectStatisticsError,
  selectUpdateError,
  selectTotalReviews,
  selectPendingCount,
  selectReviewedCount,
  selectTotalPages,
  selectCurrentPage,
  selectPageSize,
  selectHasNextPage,
  selectHasPreviousPage,
} from '../store/expert-review.selector';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';

import { PageInfo } from '@shared/models/api-response.model';
import {
  ExpertReview,
  ReviewStatus,
  UpdateExpertReviewRequest,
  SimilarCaseWithStatus,
} from '../../../models/expert-review.model';

export interface ActionStep {
  id: string;
  title: string;
  description: string;
  requiredDocs: string;
  authority: string;
  deadline: string;
}

@Component({
  selector: 'app-expert-review',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    CustomDropdownComponent,
    PaginationComponent,
    TableComponent,
    HoverTooltipComponent,
    SkeletonStatCardsComponent,
    SkeletonTableComponent,
  ],
  templateUrl: './expert-review.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Scale,
        Search,
        Plus,
        Edit2,
        Trash2,
        Eye,
        ChevronLeft,
        ChevronRight,
        ChevronUp,
        ChevronDown,
        RefreshCw,
        X,
        Send,
        FileText,
        BookOpen,
        Database,
        Clock,
        CheckCircle,
        XCircle,
        AlertCircle,
        FilePlus,
        Home,
        ShieldCheck,
        ShieldAlert,
        Link2,
        Filter,
        Hash,
        Tag,
        Star,
        List,
        Calendar,
        PlusCircle,
        Loader2,
        MessageSquare,
        Cpu,
        MessageCircle,
        Lock,
        ThumbsUp,
        AlertTriangle,
        Info,
        RotateCcw,
        Building,
        Check,
        Clock1,
      }),
    },
  ],
})
export class ExpertReviewComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private store = inject(Store);
  private actions$ = inject(Actions);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  userId = 0;

  tableColumns: TableColumn[] = [
    { name: 'ID', field: 'id', type: 'text', class: 'w-16 text-center' },
    {
      name: 'Chuyên gia',
      field: 'expertName',
      type: 'custom',
      class: 'min-w-[180px] text-center',
    },
    {
      name: 'Câu hỏi',
      field: 'question',
      type: 'custom',
      class: 'min-w-[280px] max-w-[380px]',
    },
    {
      name: 'Trạng thái',
      field: 'status',
      type: 'custom',
      class: 'w-32 text-center',
    },
    {
      name: 'Ngày tạo',
      field: 'createdAt',
      type: 'date',
      format: 'dd/MM/yyyy',
      class: 'w-28',
    },
    {
      name: 'Thao tác',
      field: 'actions',
      type: 'custom',
      class: 'w-24 text-center',
    },
  ];

  filterForm = this.fb.group({
    status: [''],
    fromDate: [''],
    toDate: [''],
  });

  isFilter = false;
  selectedStatus: { label: string; value: string } | null = null;
  selectedFromDate = '';
  selectedToDate = '';
  currentPage = 1;
  pageSize = 5;

  statusItems = [
    { label: 'Tất cả trạng thái', value: '' },
    { label: 'Chờ xử lý', value: 'PENDING' },
    { label: 'Đã xem xét', value: 'REVIEWED' },
  ];

  reviews: ExpertReview[] = [];
  detail: ExpertReview | null = null;
  statistics: any = null;
  pageInfo: PageInfo | undefined = {
    totalElements: 0,
    totalPages: 1,
    size: 5,
    number: 1,
    first: true,
    last: false,
    numberOfElements: 0,
    empty: false,
  };

  isLoading$ = this.store.select(selectLoading);
  isLoadingDetail$ = this.store.select(selectLoadingDetail);
  isLoadingStats$ = this.store.select(selectLoadingStatistics);
  isUpdating$ = this.store.select(selectUpdating);
  error$ = this.store.select(selectError);
  detailError$ = this.store.select(selectDetailError);
  statsError$ = this.store.select(selectStatisticsError);
  updateError$ = this.store.select(selectUpdateError);

  totalReviews$ = this.store.select(selectTotalReviews);
  pendingCount$ = this.store.select(selectPendingCount);
  reviewedCount$ = this.store.select(selectReviewedCount);
  totalPages$ = this.store.select(selectTotalPages);
  hasNextPage$ = this.store.select(selectHasNextPage);
  hasPreviousPage$ = this.store.select(selectHasPreviousPage);

  showDetailModal = false;
  showEditModal = false;
  showSimilarCaseModal = false;
  selectedReviewId: number | null = null;
  selectedSimilarCase: SimilarCaseWithStatus | null = null;

  editForm = this.fb.group({
    editedSummary: [''],
    editedLegalBasis: [''],
    editedAnalysis: [''],
    editedConclusion: [''],
    editedActionSteps: [''],
    editedNote: [''],
    comment: [''],
  });

  editingSimilarCases: SimilarCaseWithStatus[] = [];
  editingActionSteps: ActionStep[] = [];

  /** Accordion open/close state per step index */
  openSteps: boolean[] = [];

  ngOnInit(): void {
    this.setupDetailCaseClickDelegation();

    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) {
          this.userId = user.id;
          if (this.userId !== 0) {
            this.loadInitialData();
            this.store.dispatch(
              ExpertReviewActions.loadStatistics({ expertId: this.userId }),
            );
          }
        }
      });

    this.store
      .select(selectReviews)
      .pipe(takeUntil(this.destroy$))
      .subscribe((reviews) => {
        this.reviews = reviews || [];
      });

    this.store
      .select(selectDetail)
      .pipe(takeUntil(this.destroy$))
      .subscribe((detail) => {
        this.detail = detail;
      });

    this.store
      .select(selectStatistics)
      .pipe(takeUntil(this.destroy$))
      .subscribe((stats) => {
        this.statistics = stats;
      });

    this.store
      .select(selectPageInfo)
      .pipe(takeUntil(this.destroy$))
      .subscribe((pageInfo) => {
        if (pageInfo) this.pageInfo = pageInfo;
      });

    this.filterForm.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.currentPage = 1;
        this.applyFilters();
      });

    this.actions$
      .pipe(
        ofType(ExpertReviewActions.updateReviewSuccess),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.closeEditModal();
        this.reloadCurrentPage();
      });

    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        if (params['openDetailModal'] === 'true' && params['reviewId']) {
          this.viewDetail(Number(params['reviewId']));
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { openDetailModal: null, reviewId: null },
            queryParamsHandling: 'merge',
          });
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.store.dispatch(ExpertReviewActions.resetState());
    document.body.style.overflow = 'auto';
  }

  // ==================== ACCORDION ====================

  toggleStep(index: number): void {
    this.openSteps[index] = !this.openSteps[index];
  }

  // ==================== ACTION STEPS ====================

  parseActionStepsToArray(stepsString: string): ActionStep[] {
    if (!stepsString) return [];
    const steps: ActionStep[] = [];
    const stepBlocks = stepsString.split(/(?=Bước \d+:)/);

    for (let i = 0; i < stepBlocks.length; i++) {
      const block = stepBlocks[i].trim();
      if (!block) continue;
      const lines = block.split('\n');
      const title = lines[0].trim();
      let description = '';
      let requiredDocs = '';
      let authority = '';
      let deadline = '';
      let currentSection = 'description';

      for (let j = 1; j < lines.length; j++) {
        const line = lines[j].trim();
        if (!line) continue;
        if (line.startsWith('Giấy tờ cần:')) {
          requiredDocs = line;
          currentSection = 'docs';
        } else if (line.startsWith('Cơ quan:')) {
          authority = line;
          currentSection = 'authority';
        } else if (line.startsWith('Thời hạn:')) {
          deadline = line;
          currentSection = 'deadline';
        } else if (currentSection === 'description') {
          description += (description ? ' ' : '') + line;
        }
      }

      steps.push({
        id: `step_${Date.now()}_${i}`,
        title,
        description,
        requiredDocs,
        authority,
        deadline,
      });
    }
    return steps;
  }

  formatActionStepsToString(steps: ActionStep[]): string {
    if (!steps.length) return '';
    return steps
      .map((step) => {
        let result = step.title;
        if (step.description) result += `\n   ${step.description}`;
        if (step.requiredDocs) result += `\n   ${step.requiredDocs}`;
        if (step.authority) result += `\n   ${step.authority}`;
        if (step.deadline) result += `\n   ${step.deadline}`;
        return result;
      })
      .join('\n');
  }

  addActionStep(): void {
    const stepNumber = this.editingActionSteps.length + 1;
    const newStep: ActionStep = {
      id: `step_${Date.now()}`,
      title: `Bước ${stepNumber}: `,
      description: '',
      requiredDocs: '',
      authority: '',
      deadline: '',
    };
    this.editingActionSteps.push(newStep);
    // Auto-open the new step
    this.openSteps[this.editingActionSteps.length - 1] = true;
    this.syncActionStepsToForm();
  }

  removeActionStep(index: number): void {
    this.editingActionSteps.splice(index, 1);
    this.openSteps.splice(index, 1);
    this.editingActionSteps.forEach((step, idx) => {
      const currentNumber = parseInt(
        step.title.match(/Bước (\d+):/)?.[1] || '0',
      );
      if (currentNumber !== idx + 1) {
        step.title = step.title.replace(/Bước \d+:/, `Bước ${idx + 1}:`);
      }
    });
    this.syncActionStepsToForm();
  }

  private syncActionStepsToForm(): void {
    this.editForm.patchValue({
      editedActionSteps: this.formatActionStepsToString(
        this.editingActionSteps,
      ),
    });
  }

  updateStepTitle(index: number, title: string): void {
    this.editingActionSteps[index].title = title;
    this.syncActionStepsToForm();
  }

  updateStepDescription(index: number, description: string): void {
    this.editingActionSteps[index].description = description;
    this.syncActionStepsToForm();
  }

  updateStepRequiredDocs(index: number, docs: string): void {
    this.editingActionSteps[index].requiredDocs = docs;
    this.syncActionStepsToForm();
  }

  updateStepAuthority(index: number, authority: string): void {
    this.editingActionSteps[index].authority = authority;
    this.syncActionStepsToForm();
  }

  updateStepDeadline(index: number, deadline: string): void {
    this.editingActionSteps[index].deadline = deadline;
    this.syncActionStepsToForm();
  }

  // ==================== EVENT DELEGATION ====================

  private setupDetailCaseClickDelegation(): void {
    const handler = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest(
        '[data-view-case-id]',
      ) as HTMLElement | null;
      if (!btn) return;
      const caseId = parseInt(btn.getAttribute('data-view-case-id') || '', 10);
      if (isNaN(caseId)) return;
      if (this.detail) {
        const allCases = this.parseSimilarCases(this.detail);
        const found = allCases.find((c) => c.id === caseId);
        if (found) {
          e.preventDefault();
          e.stopPropagation();
          this.openSimilarCaseDetail(found);
          this.cdr.markForCheck();
        }
      }
    };
    document.addEventListener('click', handler, true);
    this.destroy$.subscribe({
      complete: () => document.removeEventListener('click', handler, true),
    });
  }

  // ==================== DATA LOADING ====================

  private loadInitialData(): void {
    if (!this.userId) return;
    this.store.dispatch(
      ExpertReviewActions.loadReviews({
        userId: this.userId,
        page: this.currentPage - 1,
        size: this.pageSize,
      }),
    );
  }

  private reloadCurrentPage(): void {
    if (this.isFilter) this.applyFilters();
    else this.loadInitialData();
  }

  // ==================== SIMILAR CASES ====================

  parseSimilarCases(review: ExpertReview): SimilarCaseWithStatus[] {
    return review.editedSimilarCases || [];
  }

  getAcceptedCount(cases: SimilarCaseWithStatus[]): number {
    return cases.filter((c) => c.expertStatus === 'ACCEPTED').length;
  }

  getPendingCount(cases: SimilarCaseWithStatus[]): number {
    return cases.filter((c) => !c.expertStatus || c.expertStatus === 'PENDING')
      .length;
  }

  toggleAcceptCase(caseId: number): void {
    const caseItem = this.editingSimilarCases.find((c) => c.id === caseId);
    if (!caseItem) return;
    caseItem.expertStatus =
      caseItem.expertStatus === 'ACCEPTED' ? undefined : 'ACCEPTED';
  }

  acceptAllCases(): void {
    this.editingSimilarCases.forEach((c) => (c.expertStatus = 'ACCEPTED'));
  }

  resetAllCases(): void {
    this.editingSimilarCases.forEach((c) => {
      c.expertStatus = undefined;
    });
  }

  openSimilarCaseDetail(caseItem: SimilarCaseWithStatus): void {
    this.selectedSimilarCase = caseItem;
    this.showSimilarCaseModal = true;
  }

  closeSimilarCaseModal(): void {
    this.showSimilarCaseModal = false;
    this.selectedSimilarCase = null;
  }
  // ==================== FILTERS ====================

  applyFilters(): void {
    if (!this.userId) return;
    const formValue = this.filterForm.value;
    const hasFilters = !!(
      formValue.status ||
      formValue.fromDate ||
      formValue.toDate
    );
    this.isFilter = hasFilters;

    if (!hasFilters) {
      this.loadInitialData();
      return;
    }

    const filter: any = {
      expertId: this.userId,
      page: this.currentPage - 1,
      size: this.pageSize,
    };
    if (formValue.status) filter.status = formValue.status;
    if (formValue.fromDate) {
      const d = new Date(formValue.fromDate);
      d.setHours(0, 0, 0, 0);
      filter.fromDate = d.toISOString();
    }
    if (formValue.toDate) {
      const d = new Date(formValue.toDate);
      d.setHours(23, 59, 59, 999);
      filter.toDate = d.toISOString();
    }

    this.store.dispatch(ExpertReviewActions.filterReviews({ filter }));
  }

  onStatusChange(event: { label: string; value: string }): void {
    this.selectedStatus = event;
    this.filterForm.patchValue({ status: event.value });
  }

  onFromDateChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFromDate = input.value;
    this.filterForm.patchValue({ fromDate: input.value });
  }

  onToDateChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedToDate = input.value;
    this.filterForm.patchValue({ toDate: input.value });
  }

  clearFromDate(): void {
    this.selectedFromDate = '';
    this.filterForm.patchValue({ fromDate: '' });
    this.currentPage = 1;
    this.applyFilters();
  }

  clearToDate(): void {
    this.selectedToDate = '';
    this.filterForm.patchValue({ toDate: '' });
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.currentPage = 1;
    this.isFilter = false;
    this.selectedStatus = null;
    this.selectedFromDate = '';
    this.selectedToDate = '';
    this.filterForm.reset({ status: '', fromDate: '', toDate: '' });
    this.loadInitialData();
  }

  getFormValue(controlName: string): string | null {
    const value = this.filterForm.get(controlName)?.value;
    return value && value.trim() !== '' ? value : null;
  }

  // ==================== PAGINATION ====================

  goToPage(page: number): void {
    if (page >= 1 && page <= (this.pageInfo?.totalPages || 1)) {
      this.currentPage = page;
      if (this.isFilter) this.applyFilters();
      else
        this.store.dispatch(
          ExpertReviewActions.loadReviews({
            userId: this.userId,
            page: this.currentPage - 1,
            size: this.pageSize,
          }),
        );
    }
  }

  // ==================== MODALS ====================

  viewDetail(id: number): void {
    if (!this.userId) return;
    this.selectedReviewId = id;
    this.store.dispatch(
      ExpertReviewActions.loadDetail({
        userId: this.userId,
        expertReviewId: id,
      }),
    );
    this.showDetailModal = true;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${window.scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedReviewId = null;
    this.store.dispatch(ExpertReviewActions.clearDetail());

    const scrollY = document.body.style.top;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.overflow = '';
    if (scrollY) {
      window.scrollTo(0, parseInt(scrollY || '0', 10) * -1);
    }
  }

  openEditModal(review: ExpertReview): void {
    this.selectedReviewId = review.id;
    this.editForm.patchValue({
      editedSummary: review.editedSummary || '',
      editedLegalBasis: review.editedLegalBasis || '',
      editedAnalysis: review.editedAnalysis || '',
      editedConclusion: review.editedConclusion || '',
      editedActionSteps: review.editedActionSteps || '',
      editedNote: review.editedNote || '',
      comment: review.comment || '',
    });
    this.editingActionSteps = this.parseActionStepsToArray(
      review.editedActionSteps || '',
    );
    this.openSteps = this.editingActionSteps.map(() => false);
    this.editingSimilarCases = this.parseSimilarCases(review).map((c) => ({
      ...c,
    }));
    this.showEditModal = true;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${window.scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedReviewId = null;
    this.editingSimilarCases = [];
    this.editingActionSteps = [];
    this.openSteps = [];
    this.editForm.reset();

    const scrollY = document.body.style.top;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.overflow = '';
    if (scrollY) {
      window.scrollTo(0, parseInt(scrollY || '0', 10) * -1);
    }
  }

  onSubmitEdit(): void {
    if (this.editForm.invalid || !this.selectedReviewId || !this.userId) return;
    const formValue = this.editForm.value;
    const acceptedIds = this.editingSimilarCases
      .filter((c) => c.expertStatus === 'ACCEPTED')
      .map((c) => c.id);

    const request: UpdateExpertReviewRequest = {
      userId: this.userId,
      expertReviewId: this.selectedReviewId,
      editedSummary: formValue.editedSummary || null,
      editedLegalBasis: formValue.editedLegalBasis || null,
      editedAnalysis: formValue.editedAnalysis || null,
      editedConclusion: formValue.editedConclusion || null,
      acceptedSimilarCaseIds: acceptedIds,
      rejectedSimilarCaseIds: [],
      editedActionSteps:
        this.formatActionStepsToString(this.editingActionSteps) || null,
      editedNote: formValue.editedNote || null,
      comment: formValue.comment || null,
      status: 'REVIEWED',
    };

    this.store.dispatch(ExpertReviewActions.updateReview({ request }));
  }

  // ==================== RENDER METHODS ====================

  private formatQuestion(question: string): string {
    if (!question?.trim()) return '';
    return `
      <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;">
          <div style="width:6px;height:24px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);border-radius:4px;"></div>
          <h3 style="margin:0;font-size:16px;font-weight:700;color:#1f2937;">Câu hỏi của người dùng</h3>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
          <p style="margin:0;color:#334155;line-height:1.6;">${this.escapeHtml(question)}</p>
        </div>
      </div>`;
  }

  formatReviewAsAiAnswer(review: ExpertReview): string {
    if (!review) return '';
    let html = '';
    if (review.question) html += this.formatQuestion(review.question);
    const explanationHtml = this.formatExplanationSections(review);
    if (explanationHtml) html += explanationHtml;
    const allCases = review.editedSimilarCases || [];
    if (allCases.length > 0)
      html += this.formatSimilarCasesDisplay(allCases, true);
    if (review.editedActionSteps?.trim())
      html += this.formatActionStepsDisplay(review.editedActionSteps);
    if (review.editedNote?.trim())
      html += this.formatWarningNoteDisplay(review.editedNote);
    if (review.comment?.trim())
      html += this.formatExpertCommentDisplay(review.comment);
    return html;
  }

  private formatExplanationSections(review: ExpertReview): string {
    const formatText = (text: string): string => {
      if (!text) return '';
      return text
        .split('\n')
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return '<br>';
          return `<p style="margin:8px 0;line-height:1.7;color:#374151;">${this.escapeHtml(trimmed)}</p>`;
        })
        .join('');
    };

    const sections = [
      { label: 'Tóm tắt', content: review.editedSummary },
      { label: 'Căn cứ pháp lý', content: review.editedLegalBasis },
      { label: 'Phân tích chi tiết', content: review.editedAnalysis },
      { label: 'Kết luận', content: review.editedConclusion },
    ];

    if (!sections.some((s) => s.content?.trim())) return '';

    let html = `<div style="font-family:'Segoe UI',sans-serif;margin-top:24px;">`;
    sections.forEach(({ label, content }) => {
      if (!content?.trim()) return;
      html += `
        <div style="margin-bottom:24px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">
            <div style="width:6px;height:20px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);border-radius:4px;"></div>
            <h4 style="margin:0;font-size:14px;font-weight:600;color:#4b5563;">${label}</h4>
          </div>
          <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:20px;color:#374151;line-height:1.7;">
            ${formatText(content)}
          </div>
        </div>`;
    });
    html += `</div>`;
    return html;
  }

  formatSimilarCasesDisplay(
    cases: SimilarCaseWithStatus[],
    showStatus: boolean,
  ): string {
    if (!cases?.length) return '';
    let html = `
      <div style="margin-top:32px;font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:20px;">
          <div style="width:6px;height:28px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);border-radius:4px;"></div>
          <h3 style="margin:0;font-size:18px;font-weight:700;color:#1f2937;">Tình huống tương tự</h3>
          <span style="background:#f3f4f6;padding:2px 8px;border-radius:20px;font-size:12px;color:#6b7280;">${cases.length}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">`;

    cases.forEach((item) => {
      const statusBadge =
        showStatus && item.expertStatus
          ? this.getSimilarCaseStatusBadge(item.expertStatus)
          : '';
      const borderColor =
        item.expertStatus === 'ACCEPTED' ? '#10b981' : '#e5e7eb';
      const bgColor = item.expertStatus === 'ACCEPTED' ? '#f0fdf4' : '#ffffff';

      html += `
        <div style="border:1px solid ${borderColor};border-radius:16px;overflow:hidden;background:${bgColor};">
          <div style="padding:16px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;flex:1;">
              <span style="font-weight:600;color:#1f2937;">${this.escapeHtml(item.title)}</span>
              ${this.getTypeBadge(item.type)}
              ${statusBadge}
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              ${item.reference ? `<span style="color:#9ca3af;font-size:12px;">${this.escapeHtml(item.reference)}</span>` : ''}
              <button data-view-case-id="${item.id}"
                style="background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:#fff;border:none;border-radius:8px;padding:6px 16px;font-size:13px;font-weight:500;cursor:pointer;">
                Xem chi tiết
              </button>
            </div>
          </div>
        </div>`;
    });

    html += `</div></div>`;
    return html;
  }

  private getSimilarCaseStatusBadge(status: string): string {
    if (status === 'ACCEPTED') {
      return `<span style="background:#dcfce7;color:#166534;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:600;">Đã duyệt</span>`;
    }
    return `<span style="background:#fef3c7;color:#92400e;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:600;">Chờ xử lý</span>`;
  }

  formatSimilarCaseDetail(item: SimilarCaseWithStatus): string {
    let html = `<div style="font-family:'Segoe UI',sans-serif;line-height:1.6;color:#1f2937;">`;
    if (item.question) {
      html += `<div style="margin-bottom:20px;"><h4 style="color:#4f46e5;margin:0 0 10px;font-size:14px;font-weight:600;">Câu hỏi</h4><div style="background:#f8fafc;padding:16px;border-radius:12px;color:#374151;">${item.question}</div></div>`;
    }
    if (item.description) {
      html += `<div style="margin-bottom:20px;"><h4 style="color:#4f46e5;margin:0 0 10px;font-size:14px;font-weight:600;">Mô tả tình huống</h4><div style="background:#f8fafc;padding:16px;border-radius:12px;">${item.description}</div></div>`;
    }
    if (item.analysis) {
      html += `<div style="margin-bottom:20px;"><h4 style="color:#4f46e5;margin:0 0 10px;font-size:14px;font-weight:600;">Phân tích pháp lý</h4><div style="background:#eff6ff;padding:16px;border-radius:12px;border-left:4px solid #4f46e5;">${item.analysis}</div></div>`;
    }
    if (item.answer) {
      html += `<div style="margin-bottom:20px;"><h4 style="color:#4f46e5;margin:0 0 10px;font-size:14px;font-weight:600;">Kết quả / Giải pháp</h4><div style="background:#fef9e3;padding:16px;border-radius:12px;border-left:4px solid #f59e0b;">${item.answer}</div></div>`;
    }
    html += `</div>`;
    return html;
  }

  private formatActionStepsDisplay(actionSteps: string): string {
    if (!actionSteps?.trim()) return '';
    const formatText = (text: string): string => {
      return text
        .split('\n')
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return '<br>';
          if (trimmed.match(/^(Bước\s+\d+:|Bước\s+\d+\.)/i)) {
            return `<p style="margin:12px 0 8px 0;font-weight:600;color:#1e40af;">${this.escapeHtml(trimmed)}</p>`;
          }
          return `<p style="margin:6px 0;line-height:1.7;color:#374151;">${this.escapeHtml(trimmed)}</p>`;
        })
        .join('');
    };
    return `
      <div style="margin-top:32px;font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;">
          <div style="width:6px;height:24px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);border-radius:4px;"></div>
          <h3 style="margin:0;font-size:16px;font-weight:700;color:#1f2937;">Các bước thực hiện</h3>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
          ${formatText(actionSteps)}
        </div>
      </div>`;
  }

  private formatWarningNoteDisplay(text: string): string {
    if (!text?.trim()) return '';
    const formatText = (content: string): string => {
      return content
        .split('\n')
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return '<br>';
          return `<p style="margin:8px 0;line-height:1.7;">${this.escapeHtml(trimmed)}</p>`;
        })
        .join('');
    };
    return `
      <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;">
          <div style="width:6px;height:24px;background:linear-gradient(135deg,#f59e0b,#ef4444);border-radius:4px;"></div>
          <h3 style="margin:0;font-size:16px;font-weight:700;color:#1f2937;">Lưu ý quan trọng</h3>
        </div>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:20px;color:#92400e;">
          ${formatText(text)}
        </div>
      </div>`;
  }

  private formatExpertCommentDisplay(comment: string): string {
    if (!comment?.trim()) return '';
    const formatText = (content: string): string => {
      return content
        .split('\n')
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return '<br>';
          return `<p style="margin:8px 0;line-height:1.7;">${this.escapeHtml(trimmed)}</p>`;
        })
        .join('');
    };
    return `
      <div style="margin-top:24px;font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;">
          <div style="width:6px;height:24px;background:linear-gradient(135deg,#10b981,#059669);border-radius:4px;"></div>
          <h3 style="margin:0;font-size:16px;font-weight:700;color:#1f2937;">Nhận xét của chuyên gia</h3>
        </div>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;color:#166534;">
          ${formatText(comment)}
        </div>
      </div>`;
  }

  private getRelevanceBadge(relevance: string): string {
    const map: Record<string, { bg: string; color: string; label: string }> = {
      CAO: { bg: '#fee2e2', color: '#b91c1c', label: 'Liên quan cao' },
      'TRUNG BÌNH': { bg: '#fef3c7', color: '#b45309', label: 'Trung bình' },
      THẤP: { bg: '#d1fae5', color: '#065f46', label: 'Thấp' },
    };
    const s = map[(relevance || '').toUpperCase()] || {
      bg: '#f3f4f6',
      color: '#6b7280',
      label: relevance || 'N/A',
    };
    return `<span style="background:${s.bg};color:${s.color};padding:4px 12px;border-radius:20px;font-size:11px;font-weight:500;">${s.label}</span>`;
  }

  private getTypeBadge(type: string): string {
    if (type === 'SCENARIO')
      return `<span style="background:#dbeafe;color:#1d4ed8;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:500;">Tình huống</span>`;
    if (type === 'PRECEDENT')
      return `<span style="background:#ede9fe;color:#6d28d9;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:500;">Án lệ</span>`;
    return '';
  }

  private escapeHtml(text: string): string {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== ACTIONS ====================

  refreshData(): void {
    this.currentPage = 1;
    this.clearFilters();
    if (this.userId) {
      this.store.dispatch(
        ExpertReviewActions.loadStatistics({ expertId: this.userId }),
      );
    }
  }

  goToHome(): void {
    this.router.navigate(['/expert-home']);
  }

  // ==================== UI HELPERS ====================

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
      REVIEWED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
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

  getStatusDotClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-amber-500',
      REVIEWED: 'bg-emerald-500',
    };
    return map[status] || 'bg-gray-500';
  }

  getSimilarCaseStatusClass(status: string | undefined): string {
    if (status === 'ACCEPTED')
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }

  getSimilarCaseStatusLabel(status: string | undefined): string {
    if (status === 'ACCEPTED') return 'Đã duyệt';
    return 'Chờ xử lý';
  }

  formatDate(date: string | null): string {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  hasActiveFilters(): boolean {
    return !!(
      this.selectedStatus?.value ||
      this.selectedFromDate ||
      this.selectedToDate
    );
  }

  sanitizeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  navigateToFullViewFromSimilarModal(): void {
    if (!this.selectedSimilarCase) return;

    const similarCase = this.selectedSimilarCase;

    // Đóng modal similar case hiện tại
    this.closeSimilarCaseModal();

    // Đóng modal detail nếu đang mở
    if (this.showDetailModal) {
      this.closeDetailModal();
    }

    // Điều hướng đến legal scenario page với query params
    if (similarCase.type === 'PRECEDENT') {
      // Nếu là án lệ
      this.router.navigate(['/legal-scenarios'], {
        queryParams: {
          tab: 'precedents',
          precedentId: similarCase.id,
          openDetail: 'true',
        },
      });
    } else if (similarCase.type === 'SCENARIO') {
      // Nếu là tình huống
      this.router.navigate(['/legal-scenarios'], {
        queryParams: {
          tab: 'scenarios',
          scenarioId: similarCase.id,
          openDetail: 'true',
        },
      });
    }
  }
}
