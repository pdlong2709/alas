import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { timeout } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { SkeletonListItemsComponent } from '@shared/components/skeleton';
import {
  LUCIDE_ICONS,
  LucideAngularModule,
  LucideIconProvider,
  Search,
  ArrowLeft,
  BookOpen,
  Scale,
  FileText,
  Hash,
  HelpCircle,
  Calendar,
  Tag,
  Key,
  Gavel,
  X,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  Filter,
  RefreshCw,
  Clock,
  Users,
  Award,
  Briefcase,
  Home,
  CheckCircle,
  XOctagon,
  AlertCircle,
  Info,
  Building2,
  Landmark,
  Scale as ScaleIcon,
  FileCheck,
  CalendarDays,
  BookMarked,
  Sparkles,
  Book,
  Building,
  CalendarCheck,
  Eye,
  ChevronDown,
  MapPin,
} from 'lucide-angular';
import { LegalScenario } from '@features/models/legal-scenario.model';
import {
  PrecedentResponse,
  CourtLevel,
  FilterPrecedentRequest,
} from '@features/models/precedent.model';
import * as LegalScenarioActions from '../store/legal-scenario.action';
import * as LegalSituationActions from '../../../guest/legal-scenario/store/legal-situation.action';
import {
  selectAllScenarios,
  selectScenariosLoading,
  selectScenariosError,
  selectScenariosPage,
  selectLegalCategories,
} from '../store/legal-scenario.selector';
import {
  selectPrecedent,
  selectPrecedentDetail,
  selectPrecedentLoading,
  selectPrecedentError,
  selectPrecedentTotalElements,
  selectPrecedentTotalPages,
  selectReferenceOptions,
  selectPrecedentPageInfo,
} from '../../../guest/legal-scenario/store/legal-situation.selector';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import { Subject, combineLatest, Observable, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  takeUntil,
  map,
  filter,
  first,
} from 'rxjs/operators';
import { LegalScenarioDetailModalComponent } from '../../../../shared/components/modal-legal-scenario/legal-scenario-detail.modal';
import { PrecedentDetailModalComponent } from '../../../../shared/components/modal-precedent/precedent-detail.modal';
import { CustomDropdownComponent } from '../../../../shared/components/dropdown/dropdown.component';
import { animate, style, transition, trigger } from '@angular/animations';
import { FilterScenarioRequest } from '@features/models/legal-scenario.model';
import * as BookmarkActions from '@features/user/bookmark/store/bookmark.action';
import { BookmarkType } from '@shared/enums/bookmark-type.enum';
import { selectBookmarkLoading } from '@features/user/bookmark/store/bookmark.selector';
import { ToastService } from '@shared/components/toast/toast.service';
import { PageInfo } from '@shared/models/api-response.model';

interface PrecedentFilter {
  precedentNumber: string;
  title: string;
  courtLevel: CourtLevel | null;
  approvalDateFrom: string | null;
  approvalDateTo: string | null;
  announcementDateFrom: string | null;
  announcementDateTo: string | null;
  announcementNumber: string;
  page: number;
  size: number;
}

@Component({
  selector: 'app-legal-scenario',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HeaderComponent,
    FooterComponent,
    LucideAngularModule,
    CustomDropdownComponent,
    SkeletonListItemsComponent,
  ],
  templateUrl: './legal-scenario.component.html',
  styleUrls: ['./legal-scenario.component.scss'],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({ transform: 'translateY(-10px)', opacity: 0 }),
        animate(
          '300ms ease-out',
          style({ transform: 'translateY(0)', opacity: 1 }),
        ),
      ]),
      transition(':leave', [
        animate(
          '300ms ease-in',
          style({ transform: 'translateY(-10px)', opacity: 0 }),
        ),
      ]),
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
  ],
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Building,
        CalendarCheck,
        Eye,
        X,
        Book,
        XCircle,
        Search,
        ArrowLeft,
        BookOpen,
        Scale,
        FileText,
        Hash,
        HelpCircle,
        Calendar,
        Tag,
        Key,
        Gavel,
        ChevronLeft,
        ChevronRight,
        ArrowRight,
        AlertTriangle,
        Filter,
        RefreshCw,
        Clock,
        Users,
        Award,
        Briefcase,
        Home,
        CheckCircle,
        XOctagon,
        AlertCircle,
        Info,
        Building2,
        Landmark,
        ScaleIcon,
        FileCheck,
        CalendarDays,
        BookMarked,
        Sparkles,
        ChevronDown,
        MapPin,
      }),
    },
  ],
})
export class LegalScenarioComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);

  // Math object for template
  Math = Math;

  // Observables
  scenarios$ = this.store.select(selectAllScenarios);
  scenariosPage$ = this.store.select(selectScenariosPage);
  scenariosLoading$ = this.store.select(selectScenariosLoading);
  scenariosError$ = this.store.select(selectScenariosError);
  legalScenarioReferences$: Observable<{ value: string; label: string }[]> =
    this.store.select(selectReferenceOptions);

  precedents$ = this.store.select(selectPrecedent);
  precedentsLoading$ = this.store.select(selectPrecedentLoading);
  precedentsError$ = this.store.select(selectPrecedentError);
  precedentsTotalPages$ = this.store.select(selectPrecedentTotalPages);
  precedentsTotalElements$ = this.store.select(selectPrecedentTotalElements);

  categories$ = this.store.select(selectLegalCategories);
  bookmarkSaving$ = this.store.select(selectBookmarkLoading);

  // State
  activeTab: 'scenarios' | 'precedents' = 'scenarios';
  currentPage = 1;
  pageSize = 6;
  totalPages = 1;
  totalElements = 0;
  currentUserId: number | null = null;
  showFilters = true;

  precedentPageInfo: PageInfo | undefined = undefined;
  precedentCurrentPage = 1;

  // Forms
  scenarioFilterForm!: FormGroup;
  precedentFilterForm!: FormGroup;
  searchControl = this.fb.control('');

  private destroy$ = new Subject<void>();

  // Constants
  readonly COURT_LEVELS = [
    {
      value: CourtLevel.SUPREME,
      label: 'Tối cao',
      icon: 'landmark',
      color: 'purple',
      description: 'Tòa án nhân dân tối cao',
    },
    {
      value: CourtLevel.PROVINCIAL,
      label: 'Cấp tỉnh',
      icon: 'building2',
      color: 'blue',
      description: 'Tòa án nhân dân cấp tỉnh',
    },
    {
      value: CourtLevel.DISTRICT,
      label: 'Cấp huyện',
      icon: 'home',
      color: 'green',
      description: 'Tòa án nhân dân cấp huyện',
    },
  ];

  readonly SCENARIO_STATUS = [
    { value: 'VALID', label: 'Hợp lệ', color: 'green', icon: 'check-circle' },
    { value: 'PENDING', label: 'Chờ duyệt', color: 'yellow', icon: 'clock' },
    { value: 'CANCELLED', label: 'Đã hủy', color: 'red', icon: 'x-octagon' },
  ];

  readonly COURT_LEVEL_ITEMS: { label: string; value: string }[] = [
    { label: 'Tất cả cấp', value: '' },
    { label: 'Tối cao', value: 'SUPREME' },
    { label: 'Cấp cao', value: 'HIGH' },
    { label: 'Tỉnh/Thành phố', value: 'PROVINCE' },
    { label: 'Quận/Huyện', value: 'DISTRICT' },
  ];

  categoryItems: { label: string; value: string }[] = [];
  selectedCategoryLabel: string | null = null;
  selectedCourtLevelLabel: string | null = null;
  selectedReferenceLablel: string | null = null;

  readonly CATEGORY_STYLES: Record<
    string,
    { gradient: string; badge: string; icon: string }
  > = {
    LAO_DONG: {
      gradient: 'from-orange-500 to-red-500',
      badge: 'bg-orange-100 text-orange-700 border-orange-200',
      icon: 'briefcase',
    },
    CIVIL: {
      gradient: 'from-green-500 to-emerald-500',
      badge: 'bg-green-100 text-green-700 border-green-200',
      icon: 'file-text',
    },
    CRIMINAL: {
      gradient: 'from-red-500 to-rose-500',
      badge: 'bg-red-100 text-red-700 border-red-200',
      icon: 'gavel',
    },
    ADMINISTRATIVE: {
      gradient: 'from-yellow-500 to-amber-500',
      badge: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      icon: 'file-check',
    },
    COMMERCIAL: {
      gradient: 'from-purple-500 to-indigo-500',
      badge: 'bg-purple-100 text-purple-700 border-purple-200',
      icon: 'scale',
    },
  };

  constructor(private route: ActivatedRoute) {
    this.initForms();
  }

  private initForms(): void {
    // Scenario filter form
    this.scenarioFilterForm = this.fb.group({
      scenarioNumber: [''],
      title: [''],
      relatedLaw: [''],
      category: [''],
    });

    // Precedent filter form với đầy đủ thuộc tính theo yêu cầu
    this.precedentFilterForm = this.fb.group({
      precedentNumber: [''],
      title: [''],
      courtLevel: [''],
      approvalDateFrom: [''],
      approvalDateTo: [''],
      announcementDateFrom: [''],
      announcementDateTo: [''],
      announcementNumber: [''],
    });
  }

  ngOnInit(): void {
    // Get current user
    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.currentUserId = user?.id || null;
      });

    // Load categories and build dropdown items
    this.store.dispatch(LegalScenarioActions.getAllCategories());
    this.categories$.pipe(takeUntil(this.destroy$)).subscribe((cats) => {
      this.categoryItems = [
        { label: 'Tất cả lĩnh vực', value: '' },
        { label: 'Của tôi', value: 'mine' },
        ...(cats || []).map((c) => ({ label: c.name, value: c.code })),
      ];
    });

    // load references for filter dropdown
    this.store.dispatch(LegalSituationActions.loadReferences());

    // Load initial data with default filters
    this.applyScenarioFilters();
    this.loadPrecedents();

    // Handle search with debounce
    this.searchControl.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(500), distinctUntilChanged())
      .subscribe((searchTerm) => {
        this.currentPage = 1;
        this.updateSearchInForms(searchTerm || '');
        this.applyFilters();
      });

    // Handle scenario filter form changes
    this.scenarioFilterForm.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(() => {
        this.currentPage = 1;
        if (this.activeTab === 'scenarios') {
          this.applyScenarioFilters();
        }
      });

    // Handle precedent filter form changes
    this.precedentFilterForm.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(() => {
        this.currentPage = 1;
        if (this.activeTab === 'precedents') {
          this.applyPrecedentFilters();
        }
      });

    // Handle page changes for scenarios
    this.scenariosPage$.pipe(takeUntil(this.destroy$)).subscribe((page) => {
      if (page && this.activeTab === 'scenarios') {
        this.currentPage = (page.number ?? 0) + 1;
        this.pageSize = page.size ?? this.pageSize;
        this.totalPages = page.totalPages ?? 1;
        this.totalElements = page.totalElements ?? 0;
      }
    });

    // Handle page changes for precedents
    combineLatest([this.precedentsTotalPages$, this.precedentsTotalElements$])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([totalPages, totalElements]) => {
        if (this.activeTab === 'precedents') {
          this.totalPages = totalPages || 1;
          this.totalElements = totalElements || 0;
        }
      });

    // Get precedent page info
    this.store
      .select(selectPrecedentPageInfo)
      .pipe(takeUntil(this.destroy$))
      .subscribe((pageInfo) => {
        this.precedentPageInfo = pageInfo;
      });

    this.handleQueryParams();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateSearchInForms(searchTerm: string): void {
    if (this.activeTab === 'scenarios') {
      this.scenarioFilterForm.patchValue(
        { title: searchTerm },
        { emitEvent: false },
      );
    } else {
      this.precedentFilterForm.patchValue(
        { title: searchTerm },
        { emitEvent: false },
      );
    }
  }

  // Data loading methods
  loadScenarios(): void {
    this.store.dispatch(
      LegalScenarioActions.loadLegalScenarios({
        page: 0,
        size: this.pageSize,
      }),
    );
  }

  loadPrecedents(): void {
    this.applyPrecedentFilters();
  }

  // Filter methods
  applyFilters(): void {
    if (this.activeTab === 'scenarios') {
      this.applyScenarioFilters();
    } else {
      this.applyPrecedentFilters();
    }
  }

  private getFormValue(controlName: string, form: FormGroup): string | null {
    const value = form.get(controlName)?.value;
    return value && value.trim() !== '' ? value : null;
  }

  private applyScenarioFilters(): void {
    const category = this.getFormValue('category', this.scenarioFilterForm);

    const payload: FilterScenarioRequest = {
      userId: category === 'mine' ? this.currentUserId : null,
      scenarioNumber: this.getFormValue(
        'scenarioNumber',
        this.scenarioFilterForm,
      ),
      title: this.getFormValue('title', this.scenarioFilterForm),
      relatedLaw: this.getFormValue('relatedLaw', this.scenarioFilterForm),
      category: category === 'mine' ? null : category,
      scenarioStatus: 'VALID',
      page: this.currentPage - 1,
      size: this.pageSize,
      isManagementView: false,
    };

    this.store.dispatch(LegalScenarioActions.filterScenarios({ payload }));
  }

  private applyPrecedentFilters(): void {
    const formValue = this.precedentFilterForm.value;

    const payload: FilterPrecedentRequest = {
      precedentNumber: formValue.precedentNumber || '',
      title: formValue.title || '',
      courtLevel: formValue.courtLevel || null,
      approvalDateFrom: formValue.approvalDateFrom || null,
      approvalDateTo: formValue.approvalDateTo || null,
      announcementDateFrom: formValue.announcementDateFrom || null,
      announcementDateTo: formValue.announcementDateTo || null,
      announcementNumber: formValue.announcementNumber || '',
      page: this.currentPage - 1,
      size: this.pageSize,
    };

    // Remove empty values
    Object.keys(payload).forEach((key) => {
      const value = payload[key as keyof FilterPrecedentRequest];
      if (value === '' || value === null) {
        (payload as any)[key] = null;
      }
    });

    this.store.dispatch(
      LegalSituationActions.filterPrecedent({ filters: payload }),
    );
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyFilters();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.goToPage(this.currentPage - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.goToPage(this.currentPage + 1);
    }
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    const half = Math.floor(maxVisible / 2);

    let start = Math.max(1, this.currentPage - half);
    let end = 0;
    if (this.activeTab === 'scenarios') {
      end = Math.min(this.totalPages, start + maxVisible - 1);
    } else {
      end = Math.min(
        this.precedentPageInfo?.totalPages || 0,
        start + maxVisible - 1,
      );
    }

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  // Utility methods
  getLegalProvisionsCount(precedent: PrecedentResponse): number {
    if (!precedent?.legalProvisions) return 0;
    return precedent.legalProvisions.split(',').filter((p) => p.trim()).length;
  }

  getKeywordsCount(precedent: PrecedentResponse): number {
    if (!precedent?.keywords) return 0;
    return precedent.keywords.split(';').filter((k) => k.trim()).length;
  }

  getRelatedLawsCount(scenario: LegalScenario): number {
    return scenario?.relatedLaws?.length ?? 0;
  }

  // Filter state
  isFilterActive(): boolean {
    if (this.activeTab === 'scenarios') {
      const value = this.scenarioFilterForm.value;
      return !!(
        this.searchControl.value ||
        value.scenarioNumber ||
        value.relatedLaw ||
        value.category
      );
    } else {
      const value = this.precedentFilterForm.value;
      return !!(
        this.searchControl.value ||
        value.precedentNumber ||
        value.courtLevel ||
        value.approvalDateFrom ||
        value.approvalDateTo ||
        value.announcementDateFrom ||
        value.announcementDateTo ||
        value.announcementNumber
      );
    }
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });

    if (this.activeTab === 'scenarios') {
      this.selectedCategoryLabel = null;
      this.selectedReferenceLablel = null;
      this.scenarioFilterForm.reset(
        {
          scenarioNumber: '',
          title: '',
          relatedLaw: '',
          category: '',
        },
        { emitEvent: false },
      );
      this.currentPage = 1;
      this.applyScenarioFilters();
    } else {
      this.selectedCourtLevelLabel = null;
      this.precedentFilterForm.reset(
        {
          precedentNumber: '',
          title: '',
          courtLevel: '',
          approvalDateFrom: '',
          approvalDateTo: '',
          announcementDateFrom: '',
          announcementDateTo: '',
          announcementNumber: '',
        },
        { emitEvent: false },
      );
      this.currentPage = 1;
      this.applyPrecedentFilters();
    }
  }

  // Dropdown change handlers
  onCategoryChange(event: { label: string; value: string }): void {
    this.selectedCategoryLabel = event.value ? event.label : null;
    this.scenarioFilterForm.patchValue({ category: event.value });
  }

  onCourtLevelChange(event: { label: string; value: string }): void {
    this.selectedCourtLevelLabel = event.value ? event.label : null;
    this.precedentFilterForm.patchValue({ courtLevel: event.value });
  }

  onReferenceChange(event: { label: string; value: string }): void {
    this.selectedReferenceLablel = event.value ? event.label : null;
    this.scenarioFilterForm.patchValue({ relatedLaw: event.value });
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  retryLoad(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  // Modal methods
  viewScenarioDetail(scenario: LegalScenario): void {
    this.dialog.open(LegalScenarioDetailModalComponent, {
      data: scenario,
      width: '95vw',
      maxWidth: '1200px',
      maxHeight: '90vh',
      panelClass: [
        'legal-scenario-detail-modal',
        'rounded-2xl',
        'overflow-hidden',
      ],
      backdropClass: ['bg-gray-900/50', 'backdrop-blur-sm'],
      disableClose: false,
      autoFocus: false,
    });
  }

  viewPrecedentDetail(precedent: PrecedentResponse): void {
    console.log('Mở chi tiết precedent:', precedent);

    this.store.dispatch(
      LegalSituationActions.getPrecedentDetail({ id: precedent.id }),
    );

    this.store
      .select(selectPrecedentDetail)
      .pipe(
        takeUntil(this.destroy$),
        filter((detail) => !!detail),
        first(),
      )
      .subscribe((detail) => {
        console.log('Đã nhận chi tiết:', detail);
        this.dialog.open(PrecedentDetailModalComponent, {
          data: detail,
          width: '95vw',
          maxWidth: '1200px',
          maxHeight: '90vh',
          panelClass: [
            'precedent-detail-modal',
            'rounded-2xl',
            'overflow-hidden',
          ],
          backdropClass: ['bg-gray-900/50', 'backdrop-blur-sm'],
          disableClose: false,
          autoFocus: false,
        });
      });
  }

  saveScenarioBookmark(event: Event, scenarioId: number): void {
    event.stopPropagation();

    if (!scenarioId || Number.isNaN(scenarioId)) {
      this.toastService.warning('Không tìm thấy ID tình huống để lưu.');
      return;
    }

    if (!this.currentUserId) {
      this.toastService.warning('Vui lòng đăng nhập để lưu tài liệu.');
      return;
    }

    this.store.dispatch(
      BookmarkActions.createBookmark({
        payload: {
          userId: this.currentUserId,
          bookmarkType: BookmarkType.LEGAL_SCENARIO,
          targetId: scenarioId,
        },
      }),
    );
  }

  savePrecedentBookmark(event: Event, precedentId: number): void {
    event.stopPropagation();

    if (!precedentId || Number.isNaN(precedentId)) {
      this.toastService.warning('Không tìm thấy ID án lệ để lưu.');
      return;
    }

    if (!this.currentUserId) {
      this.toastService.warning('Vui lòng đăng nhập để lưu án lệ.');
      return;
    }

    this.store.dispatch(
      BookmarkActions.createBookmark({
        payload: {
          userId: this.currentUserId,
          bookmarkType: BookmarkType.PRECEDENT,
          targetId: precedentId,
        },
      }),
    );
  }

  // Navigation
  goBack(): void {
    this.router.navigate(['/expert-home']);
  }

  // Loading states
  get isLoading$() {
    return this.activeTab === 'scenarios'
      ? this.scenariosLoading$
      : this.precedentsLoading$;
  }

  get error$() {
    return this.activeTab === 'scenarios'
      ? this.scenariosError$
      : this.precedentsError$;
  }

  get currentData$(): Observable<LegalScenario[] | PrecedentResponse[] | null> {
    if (this.activeTab === 'scenarios') {
      return this.scenarios$;
    } else {
      return this.precedents$;
    }
  }

  // UI helpers
  getCategoryStyle(category: string): {
    gradient: string;
    badge: string;
    icon: string;
  } {
    return (
      this.CATEGORY_STYLES[category] || {
        gradient: 'from-gray-500 to-gray-600',
        badge: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: 'book-open',
      }
    );
  }

  // Thêm method getCategoryGradient
  getCategoryGradient(category: string): string {
    return this.getCategoryStyle(category).gradient;
  }

  // Thêm method getCategoryBadgeColor
  getCategoryBadgeColor(category: string): string {
    return this.getCategoryStyle(category).badge;
  }

  getCourtLevelInfo(level: CourtLevel): {
    label: string;
    icon: string;
    color: string;
    description: string;
  } {
    const court = this.COURT_LEVELS.find((c) => c.value === level);
    return (
      court || {
        label: level || 'Không xác định',
        icon: 'scale',
        color: 'gray',
        description: '',
      }
    );
  }

  getStatusBadge(status: string): {
    class: string;
    icon: string;
    text: string;
  } {
    const statusMap: Record<
      string,
      { class: string; icon: string; text: string }
    > = {
      VALID: {
        class: 'bg-green-100 text-green-700 border-green-200',
        icon: 'check-circle',
        text: 'Hợp lệ',
      },
      PENDING: {
        class: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: 'clock',
        text: 'Chờ duyệt',
      },
      CANCELLED: {
        class: 'bg-red-100 text-red-700 border-red-200',
        icon: 'x-octagon',
        text: 'Đã hủy',
      },
      PENDING_DELETE: {
        class: 'bg-green-100 text-green-700 border-green-200',
        icon: 'check-circle',
        text: 'Hợp lệ',
      },
      PENDING_UNASSIGN: {
        class: 'bg-green-100 text-green-700 border-green-200',
        icon: 'check-circle',
        text: 'Hợp lệ',
      },
    };
    return (
      statusMap[status] || {
        class: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: 'info',
        text: status,
      }
    );
  }

  formatDate(date: string | Date | null | undefined): string {
    if (!date) return 'Chưa có';
    try {
      return new Date(date).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    } catch {
      return 'Ngày không hợp lệ';
    }
  }

  truncateText(text: string, maxLength: number = 150): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  stripHtml(html: string): string {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }

  // Helper methods for template
  getScenarioCategoryGradient(scenario: LegalScenario): string {
    return this.getCategoryGradient(scenario.category);
  }

  getScenarioCategoryBadgeColor(scenario: LegalScenario): string {
    return this.getCategoryBadgeColor(scenario.category);
  }

  getCourtLevelClass(level: CourtLevel): string {
    switch (level) {
      case CourtLevel.SUPREME:
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case CourtLevel.PROVINCIAL:
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case CourtLevel.DISTRICT:
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  }

  getPrecedentViewCount(precedent: PrecedentResponse): number {
    return (precedent as any).viewCount || 0;
  }

  getPrecedentUpdatedAt(precedent: PrecedentResponse): string | null {
    return (precedent as any).updatedAt || null;
  }

  getContentPosition(precedent: PrecedentResponse): string {
    if (!precedent?.contentPosition) {
      return 'Chưa xác định';
    }

    return precedent.contentPosition?.toString() || 'Chưa xác định';
  }

  private handleQueryParams(): void {
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const tab = params['tab'];
        const precedentId = params['precedentId'];
        const scenarioId = params['scenarioId'];
        const openDetail = params['openDetail'] === 'true';

        if (tab === 'precedents') {
          this.activeTab = 'precedents';
          this.currentPage = 1;
          this.applyPrecedentFilters();
        } else if (tab === 'scenarios') {
          this.activeTab = 'scenarios';
          this.currentPage = 1;
          this.applyScenarioFilters();
        }

        if (openDetail && precedentId && this.activeTab === 'precedents') {
          setTimeout(() => {
            this.openPrecedentDetailById(Number(precedentId));
          }, 500);
        }

        if (openDetail && scenarioId && this.activeTab === 'scenarios') {
          setTimeout(() => {
            this.openScenarioDetailById(Number(scenarioId));
          }, 500);
        }

        if (tab || precedentId || scenarioId) {
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: {},
            replaceUrl: true,
          });
        }
      });
  }

  private openPrecedentDetailById(id: number): void {

    this.store.dispatch(LegalSituationActions.getPrecedentDetail({ id }));

    this.store
      .select(selectPrecedentDetail)
      .pipe(
        takeUntil(this.destroy$),
        filter((detail) => !!detail && detail.id === id),
        first(),
        timeout(10000),
      )
      .subscribe({
        next: (detail) => {
          if (detail) {
            this.dialog.open(PrecedentDetailModalComponent, {
              data: detail,
              width: '95vw',
              maxWidth: '1200px',
              maxHeight: '90vh',
              panelClass: [
                'precedent-detail-modal',
                'rounded-2xl',
                'overflow-hidden',
              ],
              backdropClass: ['bg-gray-900/50', 'backdrop-blur-sm'],
              disableClose: false,
              autoFocus: false,
            });
          }
        },
        error: (err) => {
          console.error('Error loading precedent detail:', err);
          this.toastService.error('Không thể tải chi tiết án lệ');
        },
      });
  }

  private openScenarioDetailById(id: number): void {

    this.store.dispatch(
      LegalScenarioActions.loadLegalScenarios({ page: 0, size: 100 }),
    );

    this.scenarios$
      .pipe(
        takeUntil(this.destroy$),
        filter((scenarios) => scenarios && scenarios.length > 0),
        map((scenarios) => scenarios.find((s) => s.id === id)),
        filter((scenario) => !!scenario),
        first(),
        timeout(10000),
      )
      .subscribe({
        next: (scenario) => {
          if (scenario) {
            this.dialog.open(LegalScenarioDetailModalComponent, {
              data: scenario,
              width: '95vw',
              maxWidth: '1200px',
              maxHeight: '90vh',
              panelClass: [
                'legal-scenario-detail-modal',
                'rounded-2xl',
                'overflow-hidden',
              ],
              backdropClass: ['bg-gray-900/50', 'backdrop-blur-sm'],
              disableClose: false,
              autoFocus: false,
            });
          }
        },
        error: (err) => {
          console.error('Error loading scenario detail:', err);
          this.toastService.error('Không thể tải chi tiết tình huống');
        },
      });
  }
}
