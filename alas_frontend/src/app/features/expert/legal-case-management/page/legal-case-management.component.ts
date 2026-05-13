import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  ConfirmationModalComponent,
  ConfirmModalConfig,
} from '@shared/components/confirmation-modal/confirmation-modal.component';
import { HoverTooltipComponent } from '@shared/components/hover-tooltip/hover-tooltip.component';
import { Router } from '@angular/router';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import {
  SkeletonPageHeaderComponent,
  SkeletonStatCardsComponent,
  SkeletonFilterBarComponent,
  SkeletonTableComponent,
} from '@shared/components/skeleton';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Scale,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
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
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
  Link2,
} from 'lucide-angular';
import {
  debounceTime,
  distinct,
  distinctUntilChanged,
  Subject,
  Subscription,
  takeUntil,
} from 'rxjs';
import {
  AssignScenarioToAIRequest,
  CountScenarioByStatusResponse,
  FilterScenarioRequest,
  LegalScenario,
  SubmitScenarioRequest,
  UnAssignScenarioToAIRequest,
} from '@features/models/legal-scenario.model';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as LegalCaseMngActions from '../store/legal-case-management.action';
import {
  selectLegalScenarios,
  selectPageInfo,
  selectError,
  selectIsLoading,
  selectLegalCategories,
  selectDeleteLoading,
  selectSubmitLoading,
  selectScenarioStatusCounts,
} from '../store/legal-case-management.selector';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import { PageInfo } from '@shared/models/api-response.model';
import {
  LegalCategory,
  LegalCategoryLabel,
  ScenarioStatus,
} from '@shared/enums/legal-scenario.enum';

@Component({
  selector: 'app-legal-case-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    ReactiveFormsModule,
    CustomDropdownComponent,
    SkeletonStatCardsComponent,
    SkeletonTableComponent,
    ConfirmationModalComponent,
    HoverTooltipComponent,
  ],
  templateUrl: './legal-case-management.component.html',
  styleUrl: './legal-case-management.component.scss',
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
        RefreshCw,
        ArrowUpDown,
        ArrowUp,
        ArrowDown,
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
        ChevronDown,
        ShieldCheck,
        ShieldAlert,
        Link2,
      }),
    },
  ],
})
export class LegalCaseManagementComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private store = inject(Store);
  private actions$ = inject(Actions);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  // // Search & Filter
  // sortField = 'scenarioNumber';
  // sortDirection: 'asc' | 'desc' = 'desc';
  userId = 0;
  isAssigningAI = false;
  assigningScenarioId: number | null = null;
  filterForm = this.fb.group({
    searchTerm: [''],
    category: [''],
    status: [''],
  });
  isFilter: boolean = false;

  // Pagination
  currentPage = 1;
  pageSize = 5;

  // Dropdown selected labels
  selectedCategoryLabel: string | null = 'Tất cả danh mục';
  selectedStatusLabel: string | null = 'Tất cả trạng thái';

  // Dropdown options
  categories = [{ value: '', label: 'Tất cả danh mục' }];

  get categoryDropdownItems(): { label: string; value: string }[] {
    return this.categories.map((c) => ({ label: c.label, value: c.value }));
  }

  get statusDropdownItems(): { label: string; value: string }[] {
    return this.statuses.map((s) => ({ label: s.label, value: s.value }));
  }

  statuses = [
    { value: '', label: 'Tất cả trạng thái' },
    { value: 'DRAFT', label: 'Nháp' },
    { value: 'PENDING', label: 'Chờ duyệt' },
    { value: 'VALID', label: 'Đã duyệt' },
    { value: 'INVALID', label: 'Từ chối' },
    { value: 'PENDING_DELETE', label: 'Chờ xóa' },
    { value: 'PENDING_UNASSIGN', label: 'Chờ hủy gán' },
  ];

  // API data
  legalScenarios: LegalScenario[] = [];
  pageInfo: PageInfo | undefined;
  subscriptions: Subscription[] = [];
  scenarioStatusCounts: CountScenarioByStatusResponse[] | null = null;
  totalScenarios = 0;

  isLoading$ = this.store.select(selectIsLoading);
  deleteLoading$ = this.store.select(selectDeleteLoading);
  submitLoading$ = this.store.select(selectSubmitLoading);
  error$ = this.store.select(selectError);

  // Delete modal
  showDeleteModal = false;
  scenarioToDelete: LegalScenario | null = null;

  // Submit modal
  showSubmitModal = false;
  scenarioToSubmit: LegalScenario | null = null;

  // Assign AI modal
  showAssignAIModal = false;
  scenarioToAssignAI: LegalScenario | null = null;
  assignAIAction: 'assign' | 'unassign' = 'assign';
  reasonForCancelling = '';

  // Modal configs
  get submitModalConfig(): ConfirmModalConfig {
    return {
      type: 'warning',
      icon: 'send',
      title: 'Xác nhận gửi duyệt',
      message: `Bạn có chắc chắn muốn gửi tình huống <span class="font-semibold text-gray-700">"${this.scenarioToSubmit?.title}"</span> để xét duyệt? Sau khi gửi, bạn sẽ không thể hoàn tác.`,
      confirmText: 'Gửi duyệt',
      loadingText: 'Đang gửi...',
    };
  }

  get deleteModalConfig(): ConfirmModalConfig {
    return {
      type: 'danger',
      icon: 'trash-2',
      title: 'Xác nhận xoá tình huống',
      message: `Bạn có chắc chắn muốn xoá tình huống <span class="font-semibold text-gray-700">"${this.scenarioToDelete?.title}"</span> không? Hành động này không thể hoàn tác.`,
      requireReason: true,
      confirmText: 'Xoá tình huống',
      loadingText: 'Đang xoá...',
      reasonLabel: 'Lý do xóa',
      reasonPlaceholder: 'Nhập lý do xóa tình huống này...',
    };
  }

  get assignAIModalConfig(): ConfirmModalConfig {
    const isAssign = this.assignAIAction === 'assign';
    return {
      type: isAssign ? 'info' : 'warning',
      icon: isAssign ? 'shield-check' : 'shield-alert',
      title: isAssign ? 'Xác nhận gán AI' : 'Xác nhận bỏ gán AI',
      message: isAssign
        ? `Bạn có chắc chắn muốn cho phép AI sử dụng tình huống <span class="font-semibold text-gray-700">"${this.scenarioToAssignAI?.title}"</span>?`
        : `Bạn có chắc chắn muốn cấm AI sử dụng tình huống <span class="font-semibold text-gray-700">"${this.scenarioToAssignAI?.title}"</span>?`,
      confirmText: isAssign ? 'Cho phép AI' : 'Cấm AI',
      requireReason: !isAssign,
      reasonLabel: 'Lý do',
      reasonPlaceholder: 'Nhập lý do cấm AI sử dụng tình huống này...',
    };
  }

  ngOnInit(): void {
    this.subscriptions.push(
      this.store.select(selectAuthUser).subscribe((user) => {
        if (user) {
          this.userId = user.id;
          if (this.userId != 0) {
            this.store.dispatch(
              LegalCaseMngActions.getAllLegalScenariosByUser({
                payload: {
                  id: this.userId,
                  page: this.currentPage - 1,
                  size: this.pageSize,
                },
              }),
            );
          }
        }
      }),

      this.store.select(selectLegalScenarios).subscribe((legalScenarios) => {
        this.legalScenarios = legalScenarios || [];
      }),

      this.store.select(selectScenarioStatusCounts).subscribe((counts) => {
        if (counts && counts.length > 0) {
          this.totalScenarios = counts.reduce(
            (sum, item) => sum + item.quantity,
            0,
          );
        }
        this.scenarioStatusCounts = counts || null;
      }),

      this.store.select(selectPageInfo).subscribe((pageInfo) => {
        this.pageInfo = pageInfo;
      }),

      this.store.select(selectLegalCategories).subscribe((categories) => {
        this.categories = [
          { value: '', label: 'Tất cả danh mục' },
          ...(categories
            ? categories.map((cate) => ({
                value: cate.code,
                label: this.toLabelString(cate.name),
              }))
            : []),
        ];
      }),

      this.filterForm.valueChanges
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe(() => {
          this.currentPage = 1;
          const filterPayload: FilterScenarioRequest = {
            userId: this.userId,
            scenarioNumber: null, //this.getFormValue('searchTerm'),
            title: this.getFormValue('searchTerm'),
            relatedLaw: null,
            category: this.getFormValue('category'),
            scenarioStatus: this.getFormValue('status'),
            page: this.currentPage - 1,
            size: this.pageSize,
            isManagementView: true,
          };
          if (
            filterPayload.title ||
            filterPayload.category ||
            filterPayload.scenarioStatus ||
            filterPayload.scenarioNumber
          ) {
            this.isFilter = true;
          } else {
            this.isFilter = false;
          }
          this.store.dispatch(
            LegalCaseMngActions.filterScenarios({ payload: filterPayload }),
          );
        }),

      // Sau khi xóa thành công → lấy lại data trang hiện tại ngay lập tức
      this.actions$
        .pipe(
          ofType(
            LegalCaseMngActions.assignScenarioToAISuccess,
            LegalCaseMngActions.unAssignScenarioToAISuccess,
            LegalCaseMngActions.assignScenarioToAIFailure,
            LegalCaseMngActions.unAssignScenarioToAIFailure,
          ),
          takeUntil(this.destroy$),
        )
        .subscribe((action) => {
          // Tắt loading khi có kết quả (thành công hoặc thất bại)
          this.isAssigningAI = false;
          this.assigningScenarioId = null;

          // Reload data sau khi thành công
          if (action.type.includes('Success')) {
            if (this.isFilter) {
              this.reloadCurrentPage();
            } else {
              this.store.dispatch(
                LegalCaseMngActions.getAllLegalScenariosByUser({
                  payload: {
                    id: this.userId,
                    page: this.currentPage - 1,
                    size: this.pageSize,
                  },
                }),
              );
            }
            this.store.dispatch(
              LegalCaseMngActions.countScenarioByStatus({
                payload: { userId: this.userId },
              }),
            );
          }
        }),
    );

    this.store.dispatch(LegalCaseMngActions.getAllCategories());
    this.store.dispatch(
      LegalCaseMngActions.countScenarioByStatus({
        payload: { userId: this.userId },
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= (this.pageInfo?.totalPages || 1); i++) {
      pages.push(i);
    }
    return pages;
  }

  getLegalCategoryLabel(category: LegalCategory): string {
    return LegalCategoryLabel[category] || category;
  }

  getCountByStatus(status: string): number {
    return (
      this.scenarioStatusCounts?.find((item) => item.scenarioStatus === status)
        ?.quantity || 0
    );
  }

  getFormValue(controlName: string): string | null {
    const value = this.filterForm.get(controlName)?.value;
    return value && value.trim() !== '' ? value : null;
  }

  toLabelString(label: string): string {
    if (!label) return '';
    return label
      .toLowerCase()
      .split(' ')
      .filter((w) => w.trim() !== '')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  // === Actions ===

  clearSearch(): void {
    this.filterForm.patchValue({ searchTerm: '' });
    this.currentPage = 1;
  }

  onCategoryFilter(category: string): void {
    this.filterForm.patchValue({ category: category });
    this.currentPage = 1;
  }

  onCategoryDropdownSelect(event: { label: string; value: string }): void {
    this.selectedCategoryLabel = event.label;
    this.onCategoryFilter(event.value);
  }

  onStatusFilter(status: string): void {
    this.filterForm.patchValue({ status: status });
    this.currentPage = 1;
  }

  onStatusDropdownSelect(event: { label: string; value: string }): void {
    this.selectedStatusLabel = event.label;
    this.onStatusFilter(event.value);
  }

  clearFilters(): void {
    this.currentPage = 1;
    this.selectedCategoryLabel = 'Tất cả danh mục';
    this.selectedStatusLabel = 'Tất cả trạng thái';
    this.filterForm.reset({ searchTerm: '', category: '', status: '' });
  }

  // toggleSort(field: string): void {
  //   if (this.sortField === field) {
  //     this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  //   } else {
  //     this.sortField = field;
  //     this.sortDirection = 'asc';
  //   }
  // }

  goToPage(page: number): void {
    if (page >= 1 && page <= (this.pageInfo?.totalPages ?? 1)) {
      this.currentPage = page;
      const filterPayload: FilterScenarioRequest = {
        userId: this.userId,
        scenarioNumber: null, //this.getFormValue('searchTerm'),
        title: this.getFormValue('searchTerm'),
        relatedLaw: null,
        category: this.getFormValue('category'),
        scenarioStatus: this.getFormValue('status'),
        page: this.currentPage - 1,
        size: this.pageSize,
        isManagementView: true,
      };
      if (
        filterPayload.title ||
        filterPayload.category ||
        filterPayload.scenarioStatus ||
        filterPayload.scenarioNumber
      ) {
        this.isFilter = true;
      } else {
        this.isFilter = false;
      }
      this.store.dispatch(
        LegalCaseMngActions.filterScenarios({ payload: filterPayload }),
      );
    }
  }

  goToHome(): void {
    this.router.navigate(['/expert-home']);
  }

  private reloadCurrentPage(): void {
    if (this.isFilter) {
      const filterPayload: FilterScenarioRequest = {
        userId: this.userId,
        scenarioNumber: null,
        title: this.getFormValue('searchTerm'),
        relatedLaw: null,
        category: this.getFormValue('category'),
        scenarioStatus: this.getFormValue('status'),
        page: this.currentPage - 1,
        size: this.pageSize,
        isManagementView: true,
      };
      this.store.dispatch(
        LegalCaseMngActions.filterScenarios({ payload: filterPayload }),
      );
    } else {
      this.store.dispatch(
        LegalCaseMngActions.getAllLegalScenariosByUser({
          payload: {
            id: this.userId,
            page: this.currentPage - 1,
            size: this.pageSize,
          },
        }),
      );
    }
  }

  addNewScenario(): void {
    this.router.navigate(['/legal-case-management/new']);
  }

  viewScenario(scenario: any): void {
    this.router.navigate(['/legal-case-management', scenario.id]);
  }

  editScenario(scenario: any): void {
    this.router.navigate(['/legal-case-management', scenario.id], {
      queryParams: { edit: true },
    });
  }

  linkLegalReferences(scenario: LegalScenario): void {
    this.router.navigate(['/legal-case-management/new'], {
      queryParams: { scenarioId: scenario.id, step: 2 },
    });
  }

  deleteScenario(scenario: LegalScenario): void {
    this.scenarioToDelete = scenario;
    this.showDeleteModal = true;
  }

  confirmDelete(reason: string | void): void {
    if (this.scenarioToDelete) {
      this.store.dispatch(
        LegalCaseMngActions.deleteScenario({
          payload: {
            scenarioId: this.scenarioToDelete.id,
            userId: this.userId,
            reasonForDeleting: (reason as string) || '',
          },
        }),
      );
      this.closeDeleteModal();
    }
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.scenarioToDelete = null;
  }

  submitScenario(scenario: LegalScenario): void {
    this.scenarioToSubmit = scenario;
    this.showSubmitModal = true;
  }

  confirmSubmit(): void {
    if (this.scenarioToSubmit) {
      const payload: SubmitScenarioRequest = {
        scenarioId: this.scenarioToSubmit.id,
        userId: this.userId,
      };
      this.store.dispatch(LegalCaseMngActions.submitScenario({ payload }));
      this.closeSubmitModal();
    }
  }

  closeSubmitModal(): void {
    this.showSubmitModal = false;
    this.scenarioToSubmit = null;
  }

  refreshScenarios(): void {
    this.currentPage = 1;
    this.store.dispatch(
      LegalCaseMngActions.getAllLegalScenariosByUser({
        payload: {
          id: this.userId,
          page: this.currentPage - 1,
          size: this.pageSize,
        },
      }),
    );
    this.store.dispatch(
      LegalCaseMngActions.countScenarioByStatus({
        payload: { userId: this.userId },
      }),
    );
    this.clearFilters();
  }

  assignScenarioToAIAction(action: 'assign' | 'unassign', scenario: LegalScenario): void {
    this.scenarioToAssignAI = scenario;
    this.assignAIAction = action;
    this.reasonForCancelling = '';
    this.showAssignAIModal = true;
  }
  
  confirmAssignAI(reason?: string | void): void {
    if (!this.scenarioToAssignAI) return;
    
    this.isAssigningAI = true;
    this.assigningScenarioId = this.scenarioToAssignAI.id;
    
    if (this.assignAIAction === 'assign') {
      const payload: AssignScenarioToAIRequest = {
        userId: this.userId,
        scenarioId: this.scenarioToAssignAI.id,
      };
      this.store.dispatch(LegalCaseMngActions.assignScenarioToAI({ payload }));
    } else {
      const payload: UnAssignScenarioToAIRequest = {
        userId: this.userId,
        scenarioId: this.scenarioToAssignAI.id,
        reasonForCancelling: (reason as string) || '',
      };
      this.store.dispatch(LegalCaseMngActions.unAssignScenarioToAI({ payload }));
    }
    
    this.closeAssignAIModal();
  }

  isAnyActionLoading(): boolean {
    return (
      this.isAssigningAI ||
      !!this.deleteLoading$ ||
      !!this.submitLoading$ ||
      !!this.isLoading$
    );
  }

  closeAssignAIModal(): void {
    this.showAssignAIModal = false;
    this.scenarioToAssignAI = null;
    this.reasonForCancelling = '';
  }

  // === UI Helpers ===

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      [ScenarioStatus.DRAFT]: 'bg-gray-100 text-gray-700 border-gray-200',
      [ScenarioStatus.PENDING]: 'bg-amber-50 text-amber-700 border-amber-200',
      [ScenarioStatus.VALID]: 'bg-green-50 text-green-700 border-green-200',
      [ScenarioStatus.INVALID]: 'bg-red-50 text-red-700 border-red-200',
      [ScenarioStatus.PENDING_DELETE]:
        'bg-pink-50 text-pink-700 border-pink-200',
      [ScenarioStatus.PENDING_UNASSIGN]:
        'bg-violet-50 text-violet-700 border-violet-200',
    };
    return classMap[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getStatusLabel(status: string): string {
    const labelMap: Record<string, string> = {
      [ScenarioStatus.DRAFT]: 'Nháp',
      [ScenarioStatus.PENDING]: 'Chờ duyệt',
      [ScenarioStatus.VALID]: 'Đã duyệt',
      [ScenarioStatus.INVALID]: 'Từ chối',
      [ScenarioStatus.PENDING_DELETE]: 'Chờ xóa',
      [ScenarioStatus.PENDING_UNASSIGN]: 'Chờ hủy gán',
    };
    return labelMap[status] || status;
  }

  getStatusDotClass(status: string): string {
    const classMap: Record<string, string> = {
      [ScenarioStatus.DRAFT]: 'bg-gray-400',
      [ScenarioStatus.PENDING]: 'bg-amber-500',
      [ScenarioStatus.VALID]: 'bg-green-500',
      [ScenarioStatus.INVALID]: 'bg-red-500',
      [ScenarioStatus.PENDING_DELETE]: 'bg-pink-500',
      [ScenarioStatus.PENDING_UNASSIGN]: 'bg-violet-500',
    };
    return classMap[status] || 'bg-gray-400';
  }

  getCategoryClass(category: string): string {
    const classMap: Record<string, string> = {
      [LegalCategory.HINH_SU]: 'bg-red-50 text-red-700 border-red-200',
      [LegalCategory.DAN_SU]: 'bg-blue-50 text-blue-700 border-blue-200',
      [LegalCategory.LAO_DONG]: 'bg-amber-50 text-amber-700 border-amber-200',
      // 'Thương mại': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      // 'Hành chính': 'bg-purple-50 text-purple-700 border-purple-200',
    };
    return classMap[category] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getCategoryDotClass(category: string): string {
    const classMap: Record<string, string> = {
      [LegalCategory.HINH_SU]: 'bg-red-500',
      [LegalCategory.DAN_SU]: 'bg-blue-500',
      [LegalCategory.LAO_DONG]: 'bg-amber-500',
      // 'Thương mại': 'bg-emerald-500',
      // 'Hành chính': 'bg-purple-500',
    };
    return classMap[category] || 'bg-gray-500';
  }

  getCategoryLabel(category: string): string {
    const labelMap: Record<string, string> = {
      [LegalCategory.HINH_SU]: 'Hình sự',
      [LegalCategory.DAN_SU]: 'Dân sự',
      [LegalCategory.LAO_DONG]: 'Lao động',
      // 'Thương mại': 'Thương mại',
      // 'Hành chính': 'Hành chính',
    };
    return labelMap[category] || category;
  }

  getCategoryLabel_1(category: string): string {
    for (let cate of this.categories) {
      if (cate.value === category) {
        return cate.label;
      }
    }
    return category;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
}
