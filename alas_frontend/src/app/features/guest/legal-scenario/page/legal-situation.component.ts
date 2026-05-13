import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import {
  takeUntil,
  debounceTime,
  distinctUntilChanged,
  take,
  filter,
} from 'rxjs/operators';
import { ToastService } from '@shared/components/toast/toast.service';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';
import {
  HelpCircle,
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
  Users,
  FileText,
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
  Globe,
  ShieldCheck,
  BarChart,
  Archive,
  Cpu,
  Download,
  Info,
  Hash,
  Link,
  ArrowUp,
  ArrowDown,
  Link2Off,
  Loader2,
  X,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronUp,
  File,
  FolderTree,
  Layers,
  Network,
  GitBranch,
  GitPullRequest,
  BookMarked,
  Library,
  FileStack,
  Folder,
  FolderOpen,
  Heart,
  Share2,
  Printer,
  Bookmark,
  BookmarkPlus,
  ThumbsUp,
  Wallet,
  Briefcase,
  Tag,
} from 'lucide-angular';

import * as LegalScenarioActions from '../store/legal-situation.action';
import * as LegalScenarioSelectors from '../store/legal-situation.selector';
import { LegalScenario } from '../../../models/legal-scenario-guest.model';
import { LegalScenarioService } from '../../services/legal-situation.service';
import {
  PrecedentResponse,
  CourtLevel,
  FilterPrecedentRequest,
} from '../../../models/precedent.model';
import { PageInfo } from '@shared/models/api-response.model';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import * as BookmarkActions from '@features/user/bookmark/store/bookmark.action';
import { selectBookmarkLoading } from '@features/user/bookmark/store/bookmark.selector';
import { BookmarkType } from '@shared/enums/bookmark-type.enum';
import {
  SkeletonPageHeaderComponent,
  SkeletonListItemsComponent,
  SkeletonDetailContentComponent,
  SkeletonFilterBarComponent,
} from '@shared/components/skeleton';

@Component({
  selector: 'app-legal-scenario',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    CustomDropdownComponent,
    SkeletonPageHeaderComponent,
    SkeletonListItemsComponent,
    SkeletonDetailContentComponent,
    SkeletonFilterBarComponent,
    ReactiveFormsModule,
  ],
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        HelpCircle,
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
        Users,
        FileText,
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
        Globe,
        ShieldCheck,
        BarChart,
        Archive,
        Cpu,
        Download,
        Info,
        Hash,
        Link,
        ArrowUp,
        ArrowDown,
        Link2Off,
        Loader2,
        X,
        AlertTriangle,
        ArrowRight,
        ChevronLeft,
        ChevronUp,
        File,
        FolderTree,
        Layers,
        Network,
        GitBranch,
        GitPullRequest,
        BookMarked,
        Library,
        FileStack,
        Folder,
        FolderOpen,
        Heart,
        Share2,
        Printer,
        Bookmark,
        BookmarkPlus,
        ThumbsUp,
        Wallet,
        Briefcase,
        Tag,
      }),
    },
  ],
  templateUrl: './legal-situation.component.html',
})
export class LegalSituationComponent implements OnInit, OnDestroy {
  readonly defaultCortLevelLabel = 'Tất cả';
  readonly defaultReferenceLabel = 'Tất cả điều luật';

  filteredScenarios$: Observable<LegalScenario[]>;
  selectedScenario$: Observable<LegalScenario | null>;
  categories$: Observable<{ value: string; label: string }[]>;
  references$: Observable<{ value: string; label: string }[]>;
  loading$: Observable<boolean>;
  filterLoading$: Observable<boolean>;
  error$: Observable<string | null>;

  // Pagination selectors
  currentPage$: Observable<number>;
  totalPages$: Observable<number>;
  totalElements$: Observable<number>;
  hasMore$: Observable<boolean>;
  pageSize$: Observable<number>;

  selectedScenario: LegalScenario | null = null;
  currentUserId: number | null = null;
  isFilterOpen: boolean = true;

  // Tab switcher: 'scenario' | 'precedent'
  activeTab: 'scenario' | 'precedent' = 'scenario';

  precedents: PrecedentResponse[] = [];
  selectedPrecedent: PrecedentResponse | null = null;
  selectCourtLevel = [
    { value: '', label: this.defaultCortLevelLabel },
    { value: 'DISTRICT', label: 'Tòa án cấp huyện' },
    { value: 'PROVINCIAL', label: 'Tòa án cấp tỉnh' },
    { value: 'SUPREME', label: 'Tòa án nhân dân tối cao' },
  ];
  precedentLoading = false;
  precedentError: string | null = null;
  bookmarkSaving$: Observable<boolean>;

  // PagePrecedentInfo
  precedentPageInfo: PageInfo | undefined = undefined;
  filterPrecedentForm: FormGroup;
  preCurrentPage: number = 1;

  filterCriteria = {
    scenarioNumber: '',
    title: '',
    category: '',
    relatedLaw: '',
  };

  selectedReferenceLabel: string = this.defaultReferenceLabel;
  selectedCategoryLabel: string = 'Tất cả lĩnh vực';
  selectedCortLevelLabel: string = this.defaultCortLevelLabel;

  popularTags: string[] = [];

  @ViewChild('scenarioContent', { static: false }) scenarioContent!: ElementRef;

  private destroy$ = new Subject<void>();
  private filterSubject = new Subject<void>();

  constructor(
    private store: Store,
    private scenarioService: LegalScenarioService,
    private fb: FormBuilder,
    private sanitizer: DomSanitizer,
    private router: Router,
    private toastService: ToastService,
    private route: ActivatedRoute,
  ) {
    this.filteredScenarios$ = this.store.select(
      LegalScenarioSelectors.selectFilteredScenarios,
    );
    this.selectedScenario$ = this.store.select(
      LegalScenarioSelectors.selectSelectedScenario,
    );
    this.categories$ = this.store.select(
      LegalScenarioSelectors.selectCategoryOptions,
    );
    this.references$ = this.store.select(
      LegalScenarioSelectors.selectReferenceOptions,
    );
    this.loading$ = this.store.select(LegalScenarioSelectors.selectLoading);
    this.filterLoading$ = this.store.select(
      LegalScenarioSelectors.selectFilterLoading,
    );
    this.error$ = this.store.select(LegalScenarioSelectors.selectError);

    // Pagination selectors
    this.currentPage$ = this.store.select(
      LegalScenarioSelectors.selectCurrentPage,
    );
    this.totalPages$ = this.store.select(
      LegalScenarioSelectors.selectTotalPages,
    );
    this.totalElements$ = this.store.select(
      LegalScenarioSelectors.selectTotalElements,
    );
    this.hasMore$ = this.store.select(LegalScenarioSelectors.selectHasMore);
    this.pageSize$ = this.store.select(LegalScenarioSelectors.selectPageSize);
    this.bookmarkSaving$ = this.store.select(selectBookmarkLoading);

    this.filterPrecedentForm = this.fb.group({
      precedentTitle: [''],
      precedentNumber: [''],
      courtLevel: [''],
      approvalDateFrom: [''],
      approvalDateTo: [''],
      announcementDateFrom: [''],
      announcementDateTo: [''],
      announcementNumber: [''],
    });
  }

  ngOnInit(): void {
    // Load initial data
    this.store.dispatch(
      LegalScenarioActions.loadLegalScenarios({ page: 0, size: 5 }),
    );
    this.store.dispatch(LegalScenarioActions.loadCategories());
    this.store.dispatch(LegalScenarioActions.loadReferences());
    this.filterPrecedents();

    // Subscribe to selected scenario
    this.selectedScenario$
      .pipe(takeUntil(this.destroy$))
      .subscribe((scenario) => {
        this.selectedScenario = scenario;
      });

    // Setup filter debounce
    this.filterSubject
      .pipe(debounceTime(500), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });

    // filter precedent form changes
    this.filterPrecedentForm.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(200))
      .subscribe(() => {
        this.preCurrentPage = 1;
        this.filterPrecedents();
      });

    // Extract popular tags from scenarios
    this.filteredScenarios$
      .pipe(takeUntil(this.destroy$))
      .subscribe((scenarios) => {
        this.extractPopularTags(scenarios);
      });

    this.store
      .select(LegalScenarioSelectors.selectPrecedent)
      .pipe(takeUntil(this.destroy$))
      .subscribe((precedents) => {
        console.log('Received precedents from store:', precedents);
        this.precedents = precedents;
      });

    // Subscribe to selected precedent from store
    this.store
      .select(LegalScenarioSelectors.selectPrecedentDetail)
      .pipe(takeUntil(this.destroy$))
      .subscribe((precedent) => {
        this.selectedPrecedent = precedent;
      });

    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.currentUserId = user?.id || null;
      });

    this.store
      .select(LegalScenarioSelectors.selectPrecedentPageInfo)
      .pipe(takeUntil(this.destroy$))
      .subscribe((pageInfo) => {
        this.precedentPageInfo = pageInfo;
      });

    // Subscribe to activated precedent ID to scroll sidebar
    this.store
      .select(LegalScenarioSelectors.selectActivatedPrecedentId)
      .pipe(
        filter(id => id !== null),
        takeUntil(this.destroy$)
      )
      .subscribe((precedentId) => {
        if (precedentId) {
          setTimeout(
            () => this.scrollSidebarToItem(precedentId, 'precedent'),
            500,
          );
        }
      });

    // Subscribe to activated scenario ID to scroll sidebar
    this.store
      .select(LegalScenarioSelectors.selectActivatedScenarioId)
      .pipe(
        filter(id => id !== null),
        takeUntil(this.destroy$)
      )
      .subscribe((scenarioId) => {
        if (scenarioId) {
          setTimeout(
            () => this.scrollSidebarToItem(scenarioId, 'scenario'),
            500,
          );
        }
      });

    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const caseId = params['caseId'] ? +params['caseId'] : null;
        const caseType = params['caseType'] as string;

        if (!caseId || !caseType) return;

        if (caseType === 'PRECEDENT') {
          this.activeTab = 'precedent';

          const foundInCurrent = this.precedents.find(
            (p: PrecedentResponse) => p.id === caseId,
          );

          if (foundInCurrent) {
            this.selectedPrecedent = foundInCurrent;
            setTimeout(
              () => this.scrollSidebarToItem(caseId, 'precedent'),
              300,
            );
          } else {
            // ✅ Qua store
            this.store.dispatch(
              LegalScenarioActions.findAndActivePrecedent({ caseId }),
            );
          }
        } else {
          // SCENARIO
          this.activeTab = 'scenario';

          // ✅ Dispatch getScenarioDetail để load panel phải
          this.store.dispatch(
            LegalScenarioActions.getScenarioDetail({ id: caseId }),
          );

          // Tìm trong list hiện tại
          this.filteredScenarios$.pipe(take(1)).subscribe((list) => {
            const found = list.find((s) => s.id === caseId);
            if (found) {
              setTimeout(
                () => this.scrollSidebarToItem(caseId, 'scenario'),
                300,
              );
            } else {
              // ✅ Qua store
              this.store.dispatch(
                LegalScenarioActions.findAndActiveScenario({ caseId }),
              );
            }
          });
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleFilter(): void {
    this.isFilterOpen = !this.isFilterOpen;
  }

  // === Tab Switcher ===
  switchTab(tab: 'scenario' | 'precedent'): void {
    this.activeTab = tab;
    this.selectedScenario = null;
    this.selectedPrecedent = null;
    if (tab === 'scenario') {
      // this.store.dispatch(LegalScenarioActions.loadLegalScenarios({ page: 0, size: 5 }));
    } else {
      // this.store.dispatch(LegalScenarioActions.getPrecedent());
    }
  }

  // === Precedent Methods ===
  selectPrecedent(precedent: PrecedentResponse): void {
    this.selectedPrecedent = precedent;
  }

  filterPrecedents(): void {
    const values = this.filterPrecedentForm.value;
    const filterPayload: FilterPrecedentRequest = {
      precedentNumber: values.precedentNumber || null,
      title: values.precedentTitle || null,
      courtLevel: values.courtLevel || null,
      approvalDateFrom: values.approvalDateFrom || null,
      approvalDateTo: values.approvalDateTo || null,
      announcementDateFrom: values.announcementDateFrom || null,
      announcementDateTo: values.announcementDateTo || null,
      announcementNumber: values.announcementNumber || null,
      page: this.preCurrentPage - 1,
      size: 5,
    };

    this.store.dispatch(
      LegalScenarioActions.filterPrecedent({ filters: filterPayload }),
    );
  }

  clearPrecedentFilters(): void {
    this.filterPrecedentForm.reset({
      precedentNumber: '',
      title: '',
      courtLevel: '',
    });
    this.selectedCortLevelLabel = this.defaultCortLevelLabel;
  }

  onReferenceChange(event: { label: string; value: string }): void {
    this.selectedReferenceLabel = event.label;
    this.filterCriteria.relatedLaw = event.value;
    this.onFilterChange();
  }

  onCourtLevelChange(event: { label: string; value: string }): void {
    this.selectedCortLevelLabel = event.label;
    this.filterPrecedentForm.patchValue({ courtLevel: event.value });
  }

  hasActivePrecedentFilters(): boolean {
    const values = this.filterPrecedentForm.value;
    return (
      values.precedentNumber ||
      values.precedentTitle ||
      values.courtLevel ||
      values.approvalDateFrom ||
      values.approvalDateTo ||
      values.announcementDateFrom ||
      values.announcementDateTo ||
      values.announcementNumber
    );
  }

  getCourtLevelLabel(level: string): string {
    const map: Record<string, string> = {
      DISTRICT: 'Tòa án cấp huyện',
      PROVINCIAL: 'Tòa án cấp tỉnh',
      SUPREME: 'Tòa án nhân dân tối cao',
    };
    return map[level] || level;
  }

  getCourtLevelColor(level: string): string {
    const map: Record<string, string> = {
      DISTRICT: 'from-blue-500 to-cyan-600',
      PROVINCIAL: 'from-purple-500 to-violet-600',
      SUPREME: 'from-red-500 to-orange-600',
    };
    return map[level] || 'from-gray-500 to-gray-600';
  }

  getCourtLevelBadgeColor(level: string): string {
    const map: Record<string, string> = {
      DISTRICT: 'bg-blue-100 text-blue-800',
      PROVINCIAL: 'bg-purple-100 text-purple-800',
      SUPREME: 'bg-red-100 text-red-800',
    };
    return map[level] || 'bg-gray-100 text-gray-800';
  }

  getCourtLevelIcon(level: string): string {
    const map: Record<string, string> = {
      DISTRICT: 'Building',
      PROVINCIAL: 'Gavel',
      SUPREME: 'Scale',
    };
    return map[level] || 'Gavel';
  }

  onFilterChange(): void {
    this.filterSubject.next();
  }

  onPopularTagClick(tag: string): void {
    this.filterCriteria.title = tag;
    this.onFilterChange();
  }

  onCategoryChange(event: { label: string; value: string }): void {
    this.filterCriteria.category = event.value;
    this.selectedCategoryLabel = event.label;
    this.onFilterChange();
  }

  applyFilters(): void {
    const filter = {
      scenarioNumber: this.filterCriteria.scenarioNumber || null,
      title: this.filterCriteria.title || null,
      category: this.filterCriteria.category || null,
      relatedLaw: this.filterCriteria.relatedLaw || null,
      page: 0,
      size: 5,
      // isManagementView: false
    };
    this.store.dispatch(LegalScenarioActions.filterScenarios({ filter }));
  }

  hasActiveFilters(): boolean {
    return !!(
      this.filterCriteria.scenarioNumber ||
      this.filterCriteria.title ||
      this.filterCriteria.category ||
      this.filterCriteria.relatedLaw
    );
  }

  selectScenario(scenario: LegalScenario): void {
    this.scenarioService.getScenarioById(scenario.id).subscribe({
      next: (detailScenario) => {
        this.store.dispatch(
          LegalScenarioActions.selectScenario({ scenario: detailScenario }),
        );
        setTimeout(() => {
          this.scrollToContent();
        }, 100);
      },
      error: (error) => {
        console.error('Error loading scenario detail:', error);
        this.store.dispatch(LegalScenarioActions.selectScenario({ scenario }));
      },
    });
  }

  clearFilters(): void {
    this.filterCriteria = {
      scenarioNumber: '',
      title: '',
      category: '',
      relatedLaw: '',
    };
    this.selectedCategoryLabel = 'Tất cả lĩnh vực';
    this.selectedReferenceLabel = this.defaultReferenceLabel;
    this.store.dispatch(LegalScenarioActions.clearFilters());
    this.store.dispatch(
      LegalScenarioActions.loadLegalScenarios({ page: 0, size: 5 }),
    );
  }

  // Pagination methods
  onPageChange(page: number): void {
    if (this.activeTab === 'scenario') {
      this.store.dispatch(LegalScenarioActions.setPage({ page }));

      if (this.hasActiveFilters()) {
        this.store.dispatch(
          LegalScenarioActions.filterScenarios({
            filter: {
              scenarioNumber: this.filterCriteria.scenarioNumber || null,
              title: this.filterCriteria.title || null,
              category: this.filterCriteria.category || null,
              relatedLaw: this.filterCriteria.relatedLaw || null,
              page: page,
              size: 5,
            },
          }),
        );
      } else {
        this.store.dispatch(
          LegalScenarioActions.loadLegalScenarios({
            page: page,
            size: 5,
          }),
        );
      }
    } else {
      this.preCurrentPage = page;
      this.filterPrecedents();
    }
  }

  loadMore(): void {
    this.currentPage$.pipe(take(1)).subscribe((currentPage) => {
      const nextPage = currentPage + 1;

      if (this.hasActiveFilters()) {
        this.store.dispatch(
          LegalScenarioActions.filterScenarios({
            filter: {
              scenarioNumber: this.filterCriteria.scenarioNumber || null,
              title: this.filterCriteria.title || null,
              category: this.filterCriteria.category || null,
              relatedLaw: this.filterCriteria.relatedLaw || null,
              page: nextPage,
              size: 5,
            },
          }),
        );
      } else {
        this.store.dispatch(
          LegalScenarioActions.loadMoreScenarios({
            page: nextPage,
            size: 5,
          }),
        );
      }
    });
  }

  scrollToContent(): void {
    if (this.scenarioContent && this.scenarioContent.nativeElement) {
      this.scenarioContent.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return 'Không xác định';
    try {
      return new Date(dateStr).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return 'Không xác định';
    }
  }

  /**
   * Parse keywords string separated by `;` and strip surrounding quotes
   * e.g. '"Thử việc"; "Hợp đồng"' => ['Thử việc', 'Hợp đồng']
   */
  parseKeywords(keywords: string): string[] {
    if (!keywords) return [];
    // First unescape \" to "
    const unescaped = keywords.replace(/\\"/g, '"');
    return unescaped
      .split(';')
      .map((k) => k.trim().replace(/^"|"$/g, ''))
      .filter((k) => k.length > 0);
  }

  /**
   * Get the first keyword from a semicolon-separated keywords string
   */
  getFirstKeyword(keywords: string): string {
    const parsed = this.parseKeywords(keywords);
    return parsed.length > 0 ? parsed[0] : '';
  }

  /**
   * Format raw content text: convert \r\n (both literal and actual) to proper
   * line breaks, and return as trusted SafeHtml.
   */
  formatContent(htmlContent: string | null | undefined): SafeHtml {
    if (!htmlContent) return '';

    // Loại bỏ các ký tự escape không cần thiết
    let cleaned = htmlContent
      .replace(/\\"/g, '"')
      .replace(/\\n/g, '')
      .replace(/\\r/g, '');

    // Trust HTML để Angular cho phép render
    return this.sanitizer.bypassSecurityTrustHtml(cleaned);
  }

  formatJudgmentContent(content: string | null | undefined): SafeHtml {
    if (!content) return '';

    let cleaned = content
      .replace(/\\"/g, '"')
      .replace(/\\n/g, '')
      .replace(/\\r/g, '');

    return this.sanitizer.bypassSecurityTrustHtml(cleaned);
  }

  private extractPopularTags(scenarios: LegalScenario[]): void {
    const wordCount = new Map<string, number>();
    scenarios.forEach((s) => {
      // Extract from title
      s.title.split(' ').forEach((word) => {
        if (word.length > 3) {
          const lowerWord = word.toLowerCase();
          wordCount.set(lowerWord, (wordCount.get(lowerWord) || 0) + 1);
        }
      });
      // Extract from summary
      s.summary.split(' ').forEach((word) => {
        if (word.length > 3) {
          const lowerWord = word.toLowerCase();
          wordCount.set(lowerWord, (wordCount.get(lowerWord) || 0) + 1);
        }
      });
    });

    this.popularTags = Array.from(wordCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map((entry) => entry[0]);
  }

  getCategoryIcon(category: string): string {
    const iconMap: { [key: string]: string } = {
      LAO_DONG: 'Users',
      HON_NHAN: 'Heart',
      DAT_DAI: 'MapPin',
      DAN_SU: 'Scale',
      HINH_SU: 'ShieldAlert',
      HANH_CHINH: 'Building',
      DOANH_NGHIEP: 'Briefcase',
      THUE: 'Wallet',
    };
    return iconMap[category] || 'HelpCircle';
  }

  getCategoryLabel(category: string): string {
    const labelMap: { [key: string]: string } = {
      LAO_DONG: 'Lao động',
      HON_NHAN: 'Hôn nhân & Gia đình',
      DAT_DAI: 'Đất đai - Nhà ở',
      DAN_SU: 'Dân sự',
      HINH_SU: 'Hình sự',
      HANH_CHINH: 'Hành chính',
      DOANH_NGHIEP: 'Doanh nghiệp',
      THUE: 'Thuế - Kế toán',
    };
    return labelMap[category] || 'Khác';
  }

  getCategoryColor(category: string): string {
    const colorMap: { [key: string]: string } = {
      LAO_DONG: 'from-indigo-500 to-purple-600',
      HON_NHAN: 'from-pink-500 to-rose-600',
      DAT_DAI: 'from-green-500 to-emerald-600',
      DAN_SU: 'from-blue-500 to-cyan-600',
      HINH_SU: 'from-red-500 to-orange-600',
      HANH_CHINH: 'from-yellow-500 to-amber-600',
      DOANH_NGHIEP: 'from-purple-500 to-violet-600',
      THUE: 'from-teal-500 to-cyan-600',
    };
    return colorMap[category] || 'from-gray-500 to-gray-600';
  }

  getCategoryBadgeColor(category: string): string {
    const colorMap: { [key: string]: string } = {
      LAO_DONG: 'bg-indigo-100 text-indigo-800',
      HON_NHAN: 'bg-pink-100 text-pink-800',
      DAT_DAI: 'bg-green-100 text-green-800',
      DAN_SU: 'bg-blue-100 text-blue-800',
      HINH_SU: 'bg-red-100 text-red-800',
      HANH_CHINH: 'bg-yellow-100 text-yellow-800',
      DOANH_NGHIEP: 'bg-purple-100 text-purple-800',
      THUE: 'bg-teal-100 text-teal-800',
    };
    return colorMap[category] || 'bg-gray-100 text-gray-800';
  }

  getLawTypeIcon(type: string): string {
    return type === 'ARTICLE' ? 'BookOpen' : 'FileText';
  }

  viewLawDetail(law: any): void {
    if (law.documentId) {
      this.router.navigate(['/legalDocumentDetail', law.documentId]);
    }
  }

  saveScenarioBookmark(scenarioId: number): void {
    if (!scenarioId || Number.isNaN(scenarioId)) {
      this.toastService.warning('Không tìm thấy ID tình huống để lưu.');
      return;
    }

    if (!this.currentUserId) {
      this.toastService.warning('Vui lòng đăng nhập để lưu tình huống.');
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

  savePrecedentBookmark(precedentId: number): void {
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

  private scrollSidebarToItem(
    itemId: number,
    type: 'scenario' | 'precedent',
  ): void {
    const selector =
      type === 'precedent'
        ? `.precedent-sidebar-item[data-id="${itemId}"]`
        : `.scenario-sidebar-item[data-id="${itemId}"]`;

    const el = document.querySelector(selector) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}
