// user-home.component.ts
import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, BehaviorSubject, combineLatest } from 'rxjs';
import { map, takeUntil, take } from 'rxjs/operators';
import { trigger, transition, style, animate } from '@angular/animations';

import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import {
  SkeletonPageHeaderComponent,
  SkeletonListItemsComponent,
  SkeletonDetailContentComponent,
} from '@shared/components/skeleton';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import {
  LegalScenario,
  LegalCategoryResponse,
} from '@features/models/legal-scenario.model';
import { ScenarioStatus } from '@shared/enums/legal-scenario.enum';
import {
  BookmarkWithNameResponse,
  BookmarksByTypeAndUserIdRequest,
  BookmarkCountByTypeRequest,
  DeleteBookmarkRequest,
  CreateBookmarkRequest,
} from '@features/models/bookmark.model';
import { BookmarkType } from '@shared/enums/bookmark-type.enum';
import {
  loadLegalScenarios,
  getAllCategories,
} from '@features/legal/legal-scenario/store/legal-scenario.action';
import {
  selectAllScenarios,
  selectLegalCategories,
} from '@features/legal/legal-scenario/store/legal-scenario.selector';
import * as BookmarkActions from '@features/user/bookmark/store/bookmark.action';
import {
  selectBookmarks,
  selectBookmarkCountByType,
} from '@features/user/bookmark/store/bookmark.selector';

import { filterLegalDocument } from '@features/legal/legal-document/stores/legal-document.action';
import { selectLegalDocuments } from '@features/legal/legal-document/stores/legal-document.selector';
import {
  LegalDocument,
  FilterLegalDocumentRequest,
} from '@features/models/legal-document.model';
import { DocumentStatus } from '@shared/enums/document.enum';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  Bot,
  FileText,
  BookOpen,
  GitCompare,
  MessageCircle,
  Bookmark,
  Eye,
  Calendar,
  ArrowRight,
  ChevronRight,
  Sparkles,
  User,
  Award,
  Clock,
  HelpCircle,
  Lightbulb,
  Activity,
  BarChart3,
  Users,
  Shield,
  Scale,
  Gavel,
  Home,
  Search,
  Bell,
  Settings,
  LogOut,
  Lock,
  Edit2,
  Mail,
  Phone,
  MapPin,
  Globe,
  ThumbsUp,
  Star,
  Zap,
  CheckCircle,
  AlertCircle,
  Info,
  Plus,
  Trash2,
  Folder,
  Briefcase,
  Building,
  Heart,
  Filter,
  Send,
  Link2,
  Tags,
  History,
  Download,
  Upload,
  Copy,
  ExternalLink,
  X,
  Menu,
  ChevronDown,
  ChevronUp,
  Check,
  AlertTriangle,
  TrendingUp,
  Compass,
  Headphones,
  Inbox,
  Hash,
  FolderTree,
  LayoutDashboard,
  Layers,
  BookMarked,
  ScrollText,
} from 'lucide-angular';

interface BookmarkActivity {
  id: number;
  title: string;
  time: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  targetId: number;
  bookmarkType: BookmarkType;
}

@Component({
  selector: 'app-user-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    SkeletonPageHeaderComponent,
    SkeletonListItemsComponent,
    SkeletonDetailContentComponent,
  ],
  templateUrl: './user-home.component.html',
  styleUrl: './user-home.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Bot,
        FileText,
        BookOpen,
        GitCompare,
        MessageCircle,
        Bookmark,
        Eye,
        Calendar,
        ArrowRight,
        ChevronRight,
        Sparkles,
        User,
        Award,
        Clock,
        HelpCircle,
        Lightbulb,
        Activity,
        BarChart3,
        Users,
        Shield,
        Scale,
        Gavel,
        Home,
        Search,
        Bell,
        Settings,
        LogOut,
        Lock,
        Edit2,
        Mail,
        Phone,
        MapPin,
        Globe,
        ThumbsUp,
        Star,
        Zap,
        CheckCircle,
        AlertCircle,
        Info,
        Plus,
        Trash2,
        Folder,
        Briefcase,
        Building,
        Heart,
        Filter,
        Send,
        Link2,
        Tags,
        History,
        Download,
        Upload,
        Copy,
        ExternalLink,
        X,
        Menu,
        ChevronDown,
        ChevronUp,
        Check,
        AlertTriangle,
        TrendingUp,
        Compass,
        Headphones,
        Inbox,
        Hash,
        FolderTree,
        LayoutDashboard,
        Layers,
        BookMarked,
        ScrollText,
      }),
    },
  ],
  animations: [
    trigger('modalAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(100%) scale(0.95)' }),
        animate(
          '300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          style({ opacity: 1, transform: 'translateY(0) scale(1)' }),
        ),
      ]),
      transition(':leave', [
        animate(
          '200ms ease-in',
          style({ opacity: 0, transform: 'translateY(100%) scale(0.95)' }),
        ),
      ]),
    ]),
    trigger('backdropAnimation', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 })),
      ]),
      transition(':leave', [animate('200ms ease-in', style({ opacity: 0 }))]),
    ]),
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate(
          '400ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
  ],
})
export class UserHomeComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  private loadingSubject = new BehaviorSubject<boolean>(true);
  private errorSubject = new BehaviorSubject<string | null>(null);

  loading$ = this.loadingSubject.asObservable();
  error$ = this.errorSubject.asObservable();

  userName = '';
  userId: number | null = null;
  isMobile = false;

  // Scenarios
  allScenarios: LegalScenario[] = [];
  latestScenarios: LegalScenario[] = [];
  recommendedScenarios: LegalScenario[] = [];

  // Categories
  categories: LegalCategoryResponse[] = [];

  // Legal documents
  filteredLegalDocuments: LegalDocument[] = [];

  // Bookmarks
  recentBookmarks: BookmarkActivity[] = [];
  bookmarkedScenarioIds: Set<number> = new Set();
  bookmarkedDocumentIds: Set<number> = new Set();

  private bookmarkMap: Map<number, BookmarkWithNameResponse> = new Map();

  // Modal
  selectedScenario: LegalScenario | null = null;
  isModalBookmarked = false;
  activeTab: 'overview' | 'analysis' | 'resolution' = 'overview';

  popularTopics: string[] = [
    'Đất đai',
    'Hợp đồng',
    'Doanh nghiệp',
    'Lao động',
    'Hình sự',
    'Hôn nhân',
  ];

  private scenariosLoaded = false;
  private categoriesLoaded = false;

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = window.innerWidth < 768;
  }

  ngOnInit(): void {
    this.isMobile = window.innerWidth < 768;
    this.loadingSubject.next(true);
    this.loadUserData();
    this.loadCategories();
    this.loadScenarios();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.loadingSubject.complete();
    this.errorSubject.complete();
    document.body.style.overflow = '';
  }

  private loadUserData(): void {
    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user: any) => {
          if (user?.id) {
            this.userId = user.id;
            this.userName = user.fullName || 'Người dùng';
            this.loadRecentBookmarks();
          } else {
            this.userName = 'Người dùng';
          }
        },
        error: () => {
          this.errorSubject.next('Không thể tải thông tin người dùng');
          this.loadingSubject.next(false);
        },
      });
  }

  private loadRecentBookmarks(): void {
    if (!this.userId) return;

    const scenarioPayload: BookmarksByTypeAndUserIdRequest = {
      userId: this.userId,
      bookmarkType: BookmarkType.LEGAL_SCENARIO,
      page: 0,
      size: 10,
    };
    this.store.dispatch(
      BookmarkActions.getAllBookmarksByUserIdAndType({
        payload: scenarioPayload,
      }),
    );

    const lawPayload: BookmarksByTypeAndUserIdRequest = {
      userId: this.userId,
      bookmarkType: BookmarkType.LEGAL_DOCUMENT,
      page: 0,
      size: 10,
    };
    this.store.dispatch(
      BookmarkActions.getAllBookmarksByUserIdAndType({ payload: lawPayload }),
    );

    this.store
      .select(selectBookmarks)
      .pipe(
        takeUntil(this.destroy$),
        map((bookmarks) => bookmarks || []),
      )
      .subscribe((bookmarks) => {
        if (bookmarks.length > 0) {
          this.bookmarkedScenarioIds.clear();
          this.bookmarkedDocumentIds.clear();
          this.bookmarkMap.clear();

          bookmarks.forEach((bookmark) => {
            this.bookmarkMap.set(bookmark.targetId, bookmark);
            if (bookmark.bookmarkType === BookmarkType.LEGAL_SCENARIO) {
              this.bookmarkedScenarioIds.add(bookmark.targetId);
            } else if (bookmark.bookmarkType === BookmarkType.LEGAL_DOCUMENT) {
              this.bookmarkedDocumentIds.add(bookmark.targetId);
            }
          });

          const sorted = [...bookmarks]
            .sort(
              (a, b) =>
                new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
            )
            .slice(0, 5);

          this.recentBookmarks = sorted.map((b) =>
            this.mapToBookmarkActivity(b),
          );
        }
      });
  }

  private loadScenarios(): void {
    this.store.dispatch(loadLegalScenarios({ page: 0, size: 50 }));

    this.store
      .select(selectAllScenarios)
      .pipe(takeUntil(this.destroy$))
      .subscribe((scenarios) => {
        this.allScenarios = scenarios || [];
        this.latestScenarios = [...this.allScenarios]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .slice(0, 6);

        const remaining = [...this.allScenarios].slice(6);
        this.recommendedScenarios = this.shuffleArray(remaining).slice(0, 4);

        this.scenariosLoaded = true;
        this.checkLoadingComplete();
      });
  }

  private shuffleArray<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  filterLegalDocumentsByCategory(categoryCode: string): void {
    if (!categoryCode) return;

    const filterRequest: FilterLegalDocumentRequest = {
      documentCode: null,
      documentType: categoryCode,
      effectiveDate: null,
      expiredDate: null,
      issueDate: null,
      issuingBody: null,
      documentStatus: DocumentStatus.VALID,
      title: null,
      page: 0,
      size: 10,
    };

    this.store.dispatch(filterLegalDocument({ payload: filterRequest }));

    this.store
      .select(selectLegalDocuments)
      .pipe(takeUntil(this.destroy$))
      .subscribe((documents) => {
        if (documents && documents.length > 0) {
          this.router.navigate(['/legalDocument'], {
            queryParams: { category: categoryCode, filterApplied: 'true' },
          });
        } else {
          this.router.navigate(['/legalDocument'], {
            queryParams: { category: categoryCode },
          });
        }
      });
  }

  private loadCategories(): void {
    this.store.dispatch(getAllCategories());

    this.store
      .select(selectLegalCategories)
      .pipe(takeUntil(this.destroy$))
      .subscribe((categories) => {
        if (categories && categories.length > 0) {
          this.categories = categories.slice(0, 8);
        } else {
          this.categories = [
            { code: 'CIVIL', name: 'Dân sự' },
            { code: 'CRIMINAL', name: 'Hình sự' },
            { code: 'LABOR', name: 'Lao động' },
            { code: 'BUSINESS', name: 'Doanh nghiệp' },
            { code: 'FAMILY', name: 'Hôn nhân gia đình' },
            { code: 'ADMIN', name: 'Hành chính' },
            { code: 'LAND', name: 'Đất đai' },
            { code: 'TAX', name: 'Thuế' },
          ];
        }
        this.categoriesLoaded = true;
        this.checkLoadingComplete();
      });
  }

  private checkLoadingComplete(): void {
    if (this.categoriesLoaded && this.scenariosLoaded) {
      this.loadingSubject.next(false);
    }
  }

  private mapToBookmarkActivity(
    bookmark: BookmarkWithNameResponse,
  ): BookmarkActivity {
    const isScenario = bookmark.bookmarkType === BookmarkType.LEGAL_SCENARIO;
    return {
      id: bookmark.id,
      title: bookmark.targetName,
      time: this.formatRelativeTime(bookmark.savedAt),
      icon: isScenario ? 'file-text' : 'book-open',
      iconBg: isScenario ? 'bg-violet-100' : 'bg-emerald-100',
      iconColor: isScenario ? 'text-violet-600' : 'text-emerald-600',
      targetId: bookmark.targetId,
      bookmarkType: bookmark.bookmarkType,
    };
  }

  toggleBookmark(
    event: Event,
    targetId: number,
    type: 'scenario' | 'document',
  ): void {
    event.stopPropagation();
    if (!this.userId) return;

    const bookmarkType =
      type === 'scenario'
        ? BookmarkType.LEGAL_SCENARIO
        : BookmarkType.LEGAL_DOCUMENT;

    const isCurrentlyBookmarked =
      type === 'scenario'
        ? this.bookmarkedScenarioIds.has(targetId)
        : this.bookmarkedDocumentIds.has(targetId);

    if (isCurrentlyBookmarked) {
      const bookmark = this.bookmarkMap.get(targetId);
      if (bookmark) {
        const deleteRequest: DeleteBookmarkRequest = {
          bookmarkId: bookmark.id,
        };
        this.store.dispatch(
          BookmarkActions.deleteBookmark({ payload: deleteRequest }),
        );

        if (type === 'scenario') {
          this.bookmarkedScenarioIds.delete(targetId);
        } else {
          this.bookmarkedDocumentIds.delete(targetId);
        }
        this.bookmarkMap.delete(targetId);

        this.recentBookmarks = this.recentBookmarks.filter(
          (b) => b.targetId !== targetId,
        );
      }
    } else {
      const createRequest: CreateBookmarkRequest = {
        userId: this.userId,
        targetId: targetId,
        bookmarkType: bookmarkType,
      };
      this.store.dispatch(
        BookmarkActions.createBookmark({ payload: createRequest }),
      );

      if (type === 'scenario') {
        this.bookmarkedScenarioIds.add(targetId);
      } else {
        this.bookmarkedDocumentIds.add(targetId);
      }

      setTimeout(() => this.loadRecentBookmarks(), 500);
    }
  }

  isBookmarked(targetId: number, type: 'scenario' | 'document'): boolean {
    if (type === 'scenario') {
      return this.bookmarkedScenarioIds.has(targetId);
    } else {
      return this.bookmarkedDocumentIds.has(targetId);
    }
  }

  openScenarioModal(scenario: LegalScenario): void {
    this.selectedScenario = scenario;
    this.isModalBookmarked = this.bookmarkedScenarioIds.has(scenario.id);
    this.activeTab = 'overview';
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.selectedScenario = null;
    document.body.style.overflow = '';
  }

  toggleBookmarkFromModal(): void {
    if (this.selectedScenario && this.userId) {
      this.toggleBookmark(
        new Event('click'),
        this.selectedScenario.id,
        'scenario',
      );
      this.isModalBookmarked = !this.isModalBookmarked;
    }
  }

  setActiveTab(tab: 'overview' | 'analysis' | 'resolution'): void {
    this.activeTab = tab;
  }

  getLegalDocumentCountByCategory(categoryCode: string): number {
    const hash = categoryCode
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return 5 + (hash % 15);
  }

  getCategoryName(categoryCode: string): string {
    return (
      this.categories.find((c) => c.code === categoryCode)?.name || categoryCode
    );
  }

  getCategoryIcon(categoryCode: string): string {
    const icons: Record<string, string> = {
      CIVIL: 'scale',
      CRIMINAL: 'gavel',
      LABOR: 'briefcase',
      BUSINESS: 'building',
      FAMILY: 'heart',
      ADMIN: 'shield',
      LAND: 'map-pin',
      TAX: 'receipt',
    };
    return icons[categoryCode] || 'file-text';
  }

  getStatusText(status: ScenarioStatus): string {
    const map: Record<string, string> = {
      DRAFT: 'Nháp',
      PENDING: 'Chờ duyệt',
      APPROVED: 'Đã duyệt',
      REJECTED: 'Từ chối',
      PUBLISHED: 'Đã xuất bản',
    };
    return map[status] || status;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '--';
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatRelativeTime(dateStr: string): string {
    if (!dateStr) return '--';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);
    if (mins < 1) return 'Vừa xong';
    if (mins < 60) return `${mins} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return new Date(dateStr).toLocaleDateString('vi-VN');
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  viewAllScenarios(): void {
    this.router.navigate(['/user-situation']);
  }

  viewAllBookmarks(): void {
    this.router.navigate(['/bookmark']);
  }

  viewBookmark(bookmark: BookmarkActivity): void {
    if (bookmark.bookmarkType === BookmarkType.LEGAL_DOCUMENT) {
      this.router.navigate(['/legalDocumentDetail', bookmark.targetId]);
    } else {
      this.router.navigate(['/scenarios', bookmark.targetId]);
    }
  }

  searchByTopic(topic: string): void {
    this.router.navigate(['/legalDocument'], {
      queryParams: { search: topic },
    });
  }

  retry(): void {
    this.errorSubject.next(null);
    this.loadingSubject.next(true);
    this.scenariosLoaded = false;
    this.categoriesLoaded = false;
    this.loadScenarios();
    this.loadCategories();
    if (this.userId) {
      this.loadRecentBookmarks();
    }
  }
}
