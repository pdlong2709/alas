import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { debounceTime, distinctUntilChanged, Observable, Subject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

import { LegalScenarioDetailModalComponent } from '../../../../shared/components/modal-legal-scenario/legal-scenario-detail.modal';
import {
  SkeletonPageHeaderComponent,
  SkeletonStatCardsComponent,
  SkeletonFilterBarComponent,
  SkeletonTableComponent,
} from '@shared/components/skeleton';
import {
  selectFilteredScenarios,
  selectScenarioPageInfo,
  selectScenarioLoading,
  selectScenarioError,
  selectScenarioCountByStatus,
  selectPrecedents,
  selectPrecedentStatistics,
  selectPrecedentLoading,
  selectPrecedentStatisticLoading,
  selectCountStatusLoading,
} from '../store/legal-scenario-management.selector';
import * as LegalScenarioMgmtActions from '../store/legal-scenario-management.action';
import { AdminLegalScenarioResponse, CountScenarioByStatusResponse, FilterScenarioRequest, HandleRequestDeleteScenarioRequest, HandleRequestUnassignScenarioRequest, LegalScenario } from '@features/models/legal-scenario.model';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  BookOpen,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Scale,
  Database,
  Tag,
  FileText,
  MessageSquare,
  Hash,
  ShieldCheck,
  ShieldAlert,
  Send,
  FilePlus,
  Link2,
  XCircle,
  Home,
  ChevronDown,
  ArrowDownFromLine,
} from 'lucide-angular';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PageInfo } from '@shared/models/api-response.model';
import { TableColumn, TableComponent } from '@shared/components/table/table.component';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { getAllCategories } from '@features/expert/legal-case-management/store/legal-case-management.action';
import { selectLegalCategories } from '@features/expert/legal-case-management/store/legal-case-management.selector';
import { CustomDropdownComponent } from "@shared/components/dropdown/dropdown.component";
import { ScenarioStatus } from '@shared/enums/legal-scenario.enum';
import { ConfirmationModalComponent, ConfirmModalConfig } from '@shared/components/confirmation-modal/confirmation-modal.component';
import { HoverTooltipComponent } from '@shared/components/hover-tooltip/hover-tooltip.component';
import { CourtLevel, FilterPrecedentAdminRequest, PrecedentFilterResponse, PrecedentStatisticResponse } from '@features/models/precedent.model';
import { PrecedentStatus } from '@shared/enums/precedent.enum';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';

@Component({
  selector: 'app-legal-scenario-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    SkeletonTableComponent,
    SkeletonStatCardsComponent,
    PaginationComponent,
    TableComponent,
    CustomDropdownComponent,
    ReactiveFormsModule,
    ConfirmationModalComponent,
    HoverTooltipComponent,
  ],
  templateUrl: './legal-scenario-management.component.html',
  styleUrl: './legal-scenario-management.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Scale, Search, Plus, Edit2, Trash2, Eye,
        ChevronLeft, ChevronRight, RefreshCw,
        ArrowUpDown, ArrowUp, ArrowDown, X, Send,
        FileText, BookOpen, Database, Clock,
        CheckCircle, XCircle, AlertCircle, FilePlus, Home, ChevronDown,
        ShieldCheck, ShieldAlert, Link2, MessageSquare, Download, ArrowDownFromLine
      }),
    },
  ],
})

export class LegalScenarioManagementComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  readonly defaultCategoryLabel = 'Tất cả danh mục';
  readonly defaultCourtLevelLabel = 'Tất cả cấp tòa án';
  activeManagementTab: 'LEGAL_SCENARIO' | 'PRECEDENT' = 'LEGAL_SCENARIO';

  // thử sử dụng signal để làm quen
  loading$: Observable<boolean> = this.store.select(selectScenarioLoading);
  countStatusLoading$: Observable<boolean> = this.store.select(selectCountStatusLoading);
  error$: Observable<string | null> = this.store.select(selectScenarioError);;
  legalScenarios$: Observable<AdminLegalScenarioResponse[]> = this.store.select(selectFilteredScenarios);
  scenarioCountByStatus: CountScenarioByStatusResponse[] = [];
  // totalCount$: Observable<number> = this.store.select(select);;

  // signal
  legalScenariosSignal = toSignal(this.legalScenarios$, { initialValue: [] });

  totalScenarios = 0;
  userId: number | null = null;

  // precedent
  precedentLoading$: Observable<boolean> = this.store.select(selectPrecedentLoading);
  precedentStatisticLoading$: Observable<boolean> = this.store.select(selectPrecedentStatisticLoading);
  precedents$: Observable<PrecedentFilterResponse[]> = this.store.select(selectPrecedents);
  precedentStatistics$: Observable<PrecedentStatisticResponse | null> = this.store.select(selectPrecedentStatistics);


  // Search & Filter
  searchTerm = '';
  selectedCategory = '';
  // sortField = 'scenarioNumber';
  // sortDirection: 'asc' | 'desc' = 'desc';
  filterForm = this.fb.group({
    search: [''],
    category: [''],
    status: [''],
    author: [''],
  });

  filterPrecedentForm = this.fb.group({
    searchTerm: [''],
    courtLevel: [''],
    approvalDateFrom: [''],
    approvalDateTo: [''],
    announcementDateFrom: [''],
    announcementDateTo: [''],
  });

  // Pagination
  currentPage = 1;
  pageSize = 5;
  pageInfo: PageInfo | undefined = {
    totalElements: 0,
    totalPages: 1,
    size: 5,
    number: 1,
    first: true,
    last: false,
    numberOfElements: 0,
    empty: false,
  }

  // Confirmation Modal
  showReviewLegalScenarioModal = false;
  reviewAction: 'approve' | 'reject' = 'approve';
  reasonForRejection = '';
  scenarioToSubmit: AdminLegalScenarioResponse | null = null;

  // Delete Request Modal
  showDeleteRequestModal = false;
  deleteRequestAction: 'approve' | 'reject' = 'approve';
  scenarioForDeleteRequest: AdminLegalScenarioResponse | null = null;

  // Unassign Request Modal
  showUnassignRequestModal = false;
  unassignRequestAction: 'approve' | 'reject' = 'approve';
  scenarioForUnassignRequest: AdminLegalScenarioResponse | null = null;

  // table Input
  tableColumns: TableColumn[] = [
    { name: 'Mã số', field: 'scenarioNumber', type: 'text', class: 'sticky-col-left sticky-col-left-1 min-w-[128px] text-center' },
    { name: 'Tiêu đề', field: 'titleAndSummary', type: 'custom', class: 'min-w-[240px] text-left' },
    { name: 'Tác giả', field: 'author', type: 'custom', class: 'min-w-[176px]' },
    { name: 'Danh mục', field: 'category', type: 'custom', class: '' },
    { name: 'Trạng thái', field: 'status', type: 'custom', class: '' },
    { name: 'AI', field: 'AIAssigned', type: 'custom', class: '' },
    // { name: 'Ngày tạo', field: 'createdAt', type: 'date', format: 'dd/MM/yyyy', class: '' },
    { name: 'Lý do từ chối gán AI', field: 'reasonForCancelling', type: 'text', class: '' },
    { name: 'Lý do từ chối tình huống', field: 'rejectReason', type: 'text', class: '' },
    { name: 'Lý do xóa tình huống', field: 'reasonForDeleting', type: 'text', class: '' },
    { name: 'Thao tác', field: 'actions', type: 'custom', class: 'sticky-col-right min-w-[160px] text-center' },
  ]

  // Dropdown states
  activeActionMenu: number | null = null;
  selectedCategoryLabel = this.defaultCategoryLabel;
  selectedCourtLevelLabel = this.defaultCourtLevelLabel;
  categories = [
    { value: '', label: 'Tất cả danh mục' }
  ];
  courtLevels = [
    { value: '', label: this.defaultCourtLevelLabel },
    { value: CourtLevel.DISTRICT, label: 'Tòa án cấp huyện' },
    { value: CourtLevel.PROVINCIAL, label: 'Tòa án cấp tỉnh' },
    { value: CourtLevel.SUPREME, label: 'Tòa án cấp cao' },
  ];

  precedentTableColumns: TableColumn[] = [
    { name: 'Mã án lệ', field: 'precedentNumber', type: 'text', class: 'sticky-col-left sticky-col-left-1 min-w-[140px]' },
    { name: 'Tiêu đề', field: 'title', type: 'custom', class: 'min-w-[200px] max-w-[400px] truncate' },
    { name: 'Cấp tòa', field: 'courtLevel', type: 'custom', class: 'min-w-[170px]' },
    { name: 'Số công bố', field: 'announcementNumber', type: 'text', class: 'min-w-[150px]' },
    { name: 'Ngày công bố', field: 'announcementDate', type: 'date', format: 'dd/MM/yyyy', class: 'min-w-[130px]' },
    { name: 'Trạng thái', field: 'precedentStatus', type: 'custom', class: 'min-w-[130px]' },
    { name: 'Thao tác', field: 'precedentActions', type: 'custom', class: 'sticky-col-right min-w-[120px]' },
  ];

  constructor() { }

  ngOnInit(): void {

    // Dispatch Action
    this.filterScenario();
    this.store.dispatch(getAllCategories());
    this.store.dispatch(LegalScenarioMgmtActions.countScenarioByStatus());

    this.store.select(selectScenarioPageInfo).pipe(
      takeUntil(this.destroy$)
    ).subscribe(pageInfo => {
      this.pageInfo = pageInfo;
    });

    this.store.select(selectLegalCategories).pipe(
      takeUntil(this.destroy$)
    ).subscribe(categories => {
      this.categories = [
        { value: '', label: 'Tất cả danh mục' },
        ...(categories ? categories.map(cate => ({ value: cate.code, label: cate.name })) : [])];
    });

    this.store.select(selectScenarioCountByStatus).pipe(
      takeUntil(this.destroy$)
    ).subscribe(countByStatus => {
      this.scenarioCountByStatus = countByStatus;
      this.totalScenarios = countByStatus.reduce((sum, item) => sum + item.quantity, 0);
    })

    // filter form change
    this.filterForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage = 1;
      this.filterScenario();
    })
    this.filterPrecedentForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage = 1;
      this.filterPrecedents();
    })

    this.store.select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.userId = user?.id || null;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get totalPages(): number {
    if (!this.pageInfo) {
      return Math.ceil(this.legalScenariosSignal().length / this.pageSize);
    }
    return this.pageInfo.totalPages;
  }

  get reviewLegalScenarioModal(): ConfirmModalConfig {
    const isApproval = this.reviewAction === 'approve';
    return {
      type: isApproval ? 'success' : 'warning',
      icon: isApproval ? 'shield-check' : 'shield-alert',
      title: isApproval ? 'Xác nhận duyệt' : 'Xác nhận từ chối',
      message: isApproval
        ? `Bạn có chắc chắn muốn duyệt tình huống <span class="font-semibold text-gray-700">"${this.scenarioToSubmit?.title}"</span> để xét duyệt? Sau khi gửi, bạn sẽ không thể hoàn tác.`
        : `Bạn có chắc chắn muốn từ chối tình huống <span class="font-semibold text-gray-700">"${this.scenarioToSubmit?.title}"</span>? Vui lòng cung cấp lý do từ chối. Sau khi từ chối, bạn sẽ không thể hoàn tác.`,
      confirmText: isApproval ? 'Gửi duyệt' : 'Từ chối',
      requireReason: !isApproval,
      reasonLabel: 'Lý do từ chối (bắt buộc)',
      reasonPlaceholder: 'Vui lòng cung cấp lý do từ chối',
      loadingText: 'Đang gửi...',
    };
  }

  get deleteRequestModalConfig(): ConfirmModalConfig {
    const isApproval = this.deleteRequestAction === 'approve';
    return {
      type: isApproval ? 'warning' : 'info',
      icon: isApproval ? 'trash-2' : 'shield-alert',
      title: isApproval ? 'Xác nhận chấp nhận yêu cầu xóa' : 'Xác nhận từ chối yêu cầu xóa',
      message: isApproval
        ? `Bạn có chắc chắn muốn chấp nhận yêu cầu xóa tình huống <span class="font-semibold text-gray-700">"${this.scenarioForDeleteRequest?.title}"</span>? Hành động này không thể hoàn tác.`
        : `Bạn có chắc chắn muốn từ chối yêu cầu xóa tình huống <span class="font-semibold text-gray-700">"${this.scenarioForDeleteRequest?.title}"</span>?`,
      confirmText: isApproval ? 'Chấp nhận xóa' : 'Từ chối',
      loadingText: 'Đang xử lý...',
    };
  }

  get unassignRequestModalConfig(): ConfirmModalConfig {
    const isApproval = this.unassignRequestAction === 'approve';
    return {
      type: isApproval ? 'warning' : 'info',
      icon: isApproval ? 'shield-alert' : 'shield-check',
      title: isApproval ? 'Xác nhận chấp nhận hủy gán AI' : 'Xác nhận từ chối hủy gán AI',
      message: isApproval
        ? `Bạn có chắc chắn muốn chấp nhận yêu cầu hủy gán AI cho tình huống <span class="font-semibold text-gray-700">"${this.scenarioForUnassignRequest?.title}"</span>?`
        : `Bạn có chắc chắn muốn từ chối yêu cầu hủy gán AI cho tình huống <span class="font-semibold text-gray-700">"${this.scenarioForUnassignRequest?.title}"</span>?`,
      confirmText: isApproval ? 'Chấp nhận hủy gán' : 'Từ chối',
      loadingText: 'Đang xử lý...',
    };
  }

  getCountByStatus(status: string): number {
    return this.scenarioCountByStatus.find(item => item.scenarioStatus === status)?.quantity || 0;
  }

  clearSearch(): void {
    if (this.activeManagementTab === 'LEGAL_SCENARIO') {
      this.filterForm.patchValue({ search: '' });
    } else {
      this.filterPrecedentForm.patchValue({ searchTerm: '' });
    }
    this.currentPage = 1;
  }

  clearFormControl(controlName: string, defaultValue: any): void {
    this.filterPrecedentForm.patchValue({ [controlName]: defaultValue });
  }

  clearFilters(): void {
    if (this.activeManagementTab === 'LEGAL_SCENARIO') {
      this.filterForm.reset({
        search: '',
        category: '',
        status: '',
      });
      this.selectedCategoryLabel = this.defaultCategoryLabel;
    } else {
      this.filterPrecedentForm.reset({
        searchTerm: '',
        courtLevel: '',
        approvalDateFrom: '',
        approvalDateTo: '',
        announcementDateFrom: '',
        announcementDateTo: '',
      });
      this.selectedCourtLevelLabel = this.defaultCourtLevelLabel;
    }
    this.currentPage = 1;
  }

  getFormValue(controlName: string): string | null {
    let value = null;
    if (this.activeManagementTab === 'LEGAL_SCENARIO') {
      value = this.filterForm.get(controlName)?.value;
    } else {
      value = this.filterPrecedentForm.get(controlName)?.value;
    }
    return value && value.trim() !== '' ? value : null;
  }

  filterScenario(): void {
    const payload: FilterScenarioRequest = {
      category: this.getFormValue('category'),
      title: this.getFormValue('search'),
      page: this.currentPage - 1,
      size: this.pageSize,
      isManagementView: true,
    }
    this.store.dispatch(LegalScenarioMgmtActions.filterScenarios({ payload }));
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
    if (this.activeManagementTab === 'LEGAL_SCENARIO') {
      this.filterScenario();
    } else {
      this.filterPrecedents();
    }
  }

  refreshScenarios(): void {
    if (this.activeManagementTab === 'LEGAL_SCENARIO') {
      this.filterScenario();
      this.store.dispatch(LegalScenarioMgmtActions.countScenarioByStatus());
    } else {
      this.filterPrecedents();
      this.store.dispatch(LegalScenarioMgmtActions.getPrecedentStatistics());
    }
  }

  onCategoryDropdownSelect(event: { label: string; value: string }): void {
    this.selectedCategoryLabel = event.label ?? null;
    this.filterForm.patchValue({ category: event.value });
  }

  onCourtLevelDropdownSelect(event: { label: string; value: string }): void {
    this.selectedCourtLevelLabel = event.label ?? null;
    this.filterPrecedentForm.patchValue({ courtLevel: event.value });
  }

  setActiveManagementTab(tab: 'LEGAL_SCENARIO' | 'PRECEDENT'): void {
    if (this.activeManagementTab === tab) return;
    this.activeManagementTab = tab;
    this.currentPage = 1;
    this.clearFilters();
    if (tab === 'LEGAL_SCENARIO') {
      this.store.dispatch(LegalScenarioMgmtActions.countScenarioByStatus());
    } else {
      this.store.dispatch(LegalScenarioMgmtActions.getPrecedentStatistics());
    }
  }

  goToCreatePrecedent(): void {
    this.router.navigate(['/admin/create-precedent']);
  }

  private buildPrecedentFilterPayload(): FilterPrecedentAdminRequest {
    const keyword = this.getFormValue('searchTerm');
    const courtLevel = this.getFormValue('courtLevel') as CourtLevel | null;
    return {
      searchTerm: keyword,
      courtLevel: courtLevel,
      approvalDateFrom: this.getFormValue('approvalDateFrom') || null,
      approvalDateTo: this.getFormValue('approvalDateTo') || null,
      announcementDateFrom: this.getFormValue('announcementDateFrom') || null,
      announcementDateTo: this.getFormValue('announcementDateTo') || null,
      page: this.currentPage - 1,
      size: this.pageSize,
    };
  }

  filterPrecedents(): void {
    this.store.dispatch(LegalScenarioMgmtActions.filterPrecedents({ payload: this.buildPrecedentFilterPayload() }));
  }

  publishPrecedent(precedent: PrecedentFilterResponse): void {
    this.store.dispatch(LegalScenarioMgmtActions.publishPrecedent({ payload: { userId: this.userId, precedentId: precedent.id } }));
  }

  unPublishPrecedent(precedent: PrecedentFilterResponse): void {
    this.store.dispatch(LegalScenarioMgmtActions.unPublishPrecedent({ payload: { userId: this.userId, precedentId: precedent.id } }));
  }



  deletePrecedent(precedent: PrecedentFilterResponse): void {
    this.store.dispatch(LegalScenarioMgmtActions.deletePrecedent({ payload: { userId: this.userId, precedentId: precedent.id } }));
  }

  viewPrecedent(precedent: PrecedentFilterResponse): void {
    this.router.navigate(['/admin/precedent', precedent.id]);
  }

  getPrecedentStatusLabel(status: string): string {
    const map: Record<string, string> = {
      [PrecedentStatus.DRAFT]: 'Bản nháp',
      [PrecedentStatus.VALID]: 'Hợp lệ',
      [PrecedentStatus.INVALID]: 'Không hợp lệ',
      [PrecedentStatus.DELETED]: 'Đã xóa',
    };
    return map[status] || status;
  }

  getPrecedentStatusClass(status: string): string {
    const map: Record<string, string> = {
      [PrecedentStatus.DRAFT]: 'bg-blue-50 text-blue-700 border-blue-200',
      [PrecedentStatus.VALID]: 'bg-green-50 text-green-700 border-green-200',
      [PrecedentStatus.INVALID]: 'bg-red-50 text-red-700 border-red-200',
      [PrecedentStatus.DELETED]: 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return map[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getCourtLevelLabel(level: CourtLevel): string {
    const map: Record<CourtLevel, string> = {
      [CourtLevel.DISTRICT]: 'Tòa án cấp huyện',
      [CourtLevel.PROVINCIAL]: 'Tòa án cấp tỉnh',
      [CourtLevel.SUPREME]: 'Tòa án cấp cao',
    };
    return map[level] || level;
  }

  // === Handle Review Scenario ===

  acceptScenario(scenario: any) {
    this.reviewAction = 'approve';
    this.scenarioToSubmit = scenario;
    this.showReviewLegalScenarioModal = true;
    this.reasonForRejection = '';
  }

  rejectScenario(scenario: any) {
    this.reviewAction = 'reject';
    this.scenarioToSubmit = scenario;
    this.showReviewLegalScenarioModal = true;
    this.reasonForRejection = '';
  }

  confirmReviewAction(reason?: string | void) {
    if (!this.scenarioToSubmit) return;
    if (this.reviewAction === 'reject') {
      this.store.dispatch(LegalScenarioMgmtActions.rejectScenario({
        payload: {
          scenarioId: this.scenarioToSubmit.id,
          reason: reason || "Không đạt yêu cầu",
        }
      }));
    } else {
      this.store.dispatch(LegalScenarioMgmtActions.approveScenario({
        payload: {
          scenarioId: this.scenarioToSubmit.id,
        }
      }));
    }

    this.closeReviewLegalScenarioModal();
  }

  closeReviewLegalScenarioModal(): void {
    this.showReviewLegalScenarioModal = false;
    this.scenarioToSubmit = null;
    this.reasonForRejection = '';
  }

  goToHome(): void {
    this.router.navigate(['admin/dashboard']);
  }

  getCategoryClass(category: string): string {
    const classMap: Record<string, string> = {
      'Hình sự': 'bg-red-50 text-red-700 border-red-200',
      'Dân sự': 'bg-blue-50 text-blue-700 border-blue-200',
      'LAO_DONG': 'bg-amber-50 text-amber-700 border-amber-200',
      'Thương mại': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Hành chính': 'bg-purple-50 text-purple-700 border-purple-200',
    };
    return classMap[category] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getCategoryDotClass(category: string): string {
    const classMap: Record<string, string> = {
      'Hình sự': 'bg-red-500',
      'Dân sự': 'bg-blue-500',
      'LAO_DONG': 'bg-amber-500',
      'Thương mại': 'bg-emerald-500',
      'Hành chính': 'bg-purple-500',
    };
    return classMap[category] || 'bg-gray-500';
  }

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      [ScenarioStatus.DRAFT]: 'bg-gray-100 text-gray-700 border-gray-200',
      [ScenarioStatus.PENDING]: 'bg-amber-50 text-amber-700 border-amber-200',
      [ScenarioStatus.VALID]: 'bg-green-50 text-green-700 border-green-200',
      [ScenarioStatus.INVALID]: 'bg-red-50 text-red-700 border-red-200',
      [ScenarioStatus.PENDING_DELETE]: 'bg-pink-50 text-pink-700 border-pink-200',
      [ScenarioStatus.PENDING_UNASSIGN]: 'bg-violet-50 text-violet-700 border-violet-200',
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

  viewScenario(scenario: LegalScenario): void {
    this.dialog.open(LegalScenarioDetailModalComponent, {
      data: { ...scenario, isAdminView: true },
      width: '95vw',
      maxWidth: '1200px',
      maxHeight: '90vh',
      panelClass: ['legal-scenario-detail-modal', 'rounded-2xl', 'overflow-hidden'],
      backdropClass: ['bg-gray-900/50', 'backdrop-blur-sm'],
      disableClose: false,
      autoFocus: false,
    });
  }

  goToUserDetail(userId: number): void {
    this.router.navigate(['admin/user-management'], { queryParams: { userId } });
  }

  // === Handle Delete Request ===

  approveDeleteRequest(scenario: AdminLegalScenarioResponse): void {
    this.deleteRequestAction = 'approve';
    this.scenarioForDeleteRequest = scenario;
    this.showDeleteRequestModal = true;
  }

  rejectDeleteRequest(scenario: AdminLegalScenarioResponse): void {
    this.deleteRequestAction = 'reject';
    this.scenarioForDeleteRequest = scenario;
    this.showDeleteRequestModal = true;
  }

  confirmDeleteRequest(): void {
    if (!this.scenarioForDeleteRequest) return;
    const payload: HandleRequestDeleteScenarioRequest = {
      scenarioId: this.scenarioForDeleteRequest.id,
      handleActionType: this.deleteRequestAction === 'approve' ? 'APPROVE' : 'REJECT',
    };
    this.store.dispatch(LegalScenarioMgmtActions.handleRequestDeleteScenario({ payload }));
    this.closeDeleteRequestModal();
  }

  closeDeleteRequestModal(): void {
    this.showDeleteRequestModal = false;
    this.scenarioForDeleteRequest = null;
  }

  // === Handle Unassign Request ===

  approveUnassignRequest(scenario: AdminLegalScenarioResponse): void {
    this.unassignRequestAction = 'approve';
    this.scenarioForUnassignRequest = scenario;
    this.showUnassignRequestModal = true;
  }

  rejectUnassignRequest(scenario: AdminLegalScenarioResponse): void {
    this.unassignRequestAction = 'reject';
    this.scenarioForUnassignRequest = scenario;
    this.showUnassignRequestModal = true;
  }

  confirmUnassignRequest(): void {
    if (!this.scenarioForUnassignRequest) return;
    const payload: HandleRequestUnassignScenarioRequest = {
      scenarioId: this.scenarioForUnassignRequest.id,
      handleActionType: this.unassignRequestAction === 'approve' ? 'APPROVE' : 'REJECT',
    };
    this.store.dispatch(LegalScenarioMgmtActions.handleRequestUnassignScenario({ payload }));
    this.closeUnassignRequestModal();
  }

  closeUnassignRequestModal(): void {
    this.showUnassignRequestModal = false;
    this.scenarioForUnassignRequest = null;
  }

}