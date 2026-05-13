import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { BehaviorSubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import {
  BookmarkResponse,
  BookmarkWithNameResponse,
} from '@features/models/bookmark.model';
import { BookmarkType } from '@shared/enums/bookmark-type.enum';
import {
  deleteBookmark,
  deleteBookmarkFailure,
  deleteBookmarkSuccess,
  countBookmarksByUserIdAndType,
  getAllBookmarksByUserIdAndType,
} from '../store/bookmark.action';
import {
  selectBookmarkCountByTypeMap,
  selectBookmarkDeleteLoading,
  selectBookmarkError,
  selectBookmarkListLoading,
  selectBookmarks,
} from '../store/bookmark.selector';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  FileText,
  BookOpen,
  Folder,
  Plus,
  Search,
  Eye,
  Clock,
  Calendar,
  Building,
  Heart,
  Briefcase,
  Home,
  Trash2,
  ArrowRight,
  ChevronRight,
  Sparkles,
  User,
  Award,
  Star,
  Zap,
  MessageCircle,
  Scale,
  Gavel,
  Shield,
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
  HelpCircle,
  Lightbulb,
  Activity,
  BarChart3,
  Users,
  Tag,
  Link2,
  ExternalLink,
  Copy,
  Download,
  Upload,
  X,
  Menu,
  ChevronDown,
  ChevronUp,
  Check,
  AlertCircle,
  Info,
  AlertTriangle,
} from 'lucide-angular';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';

@Component({
  selector: 'app-bookmark',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
  ],
  templateUrl: './bookmark.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        FileText,
        BookOpen,
        Folder,
        Plus,
        Search,
        Eye,
        Clock,
        Calendar,
        Building,
        Heart,
        Briefcase,
        Home,
        Trash2,
        ArrowRight,
        ChevronRight,
        Sparkles,
        User,
        Award,
        Star,
        Zap,
        MessageCircle,
        Scale,
        Gavel,
        Shield,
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
        HelpCircle,
        Lightbulb,
        Activity,
        BarChart3,
        Users,
        Tag,
        Link2,
        ExternalLink,
        Copy,
        Download,
        Upload,
        X,
        Menu,
        ChevronDown,
        ChevronUp,
        Check,
        AlertCircle,
        Info,
        AlertTriangle,
      }),
    },
  ],
})
export class BookmarkComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private actions$ = inject(Actions);
  private destroy$ = new Subject<void>();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  loading$ = this.loadingSubject.asObservable();
  error$ = this.errorSubject.asObservable();

  userId: number | null = null;
  userRole: string | null = null;
  searchTerm = '';

  activeFilter: BookmarkType = BookmarkType.LEGAL_DOCUMENT;
  readonly bookmarkType = BookmarkType;
  readonly pageSize = 50;

  filterOptions: FilterOption[] = [
    {
      type: BookmarkType.LEGAL_DOCUMENT,
      label: 'Văn bản',
      icon: 'book-open',
      description: 'LEGAL_DOCUMENT',
    },
    {
      type: BookmarkType.PRECEDENT,
      label: 'Án lệ',
      icon: 'scale',
      description: 'PRECEDENT',
    },
    {
      type: BookmarkType.QUERY_SESSION,
      label: 'Câu trả lời AI',
      icon: 'message-circle',
      description: 'QUERY_SESSION',
    },
    {
      type: BookmarkType.LEGAL_SCENARIO,
      label: 'Kịch bản',
      icon: 'file-text',
      description: 'LEGAL_SCENARIO',
    },
  ];

  bookmarks: BookmarkWithNameResponse[] = [];
  filteredBookmarks: BookmarkWithNameResponse[] = [];
  bookmarkCountByType: Partial<Record<BookmarkType, number>> = {};
  isDeleteConfirmOpen = false;
  selectedBookmarkForDelete: BookmarkWithNameResponse | null = null;
  deletingBookmarkId: number | null = null;
  deleteLoading = false;

  ngOnInit(): void {
    this.bindStoreData();
    this.bindAuthUser();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.loadingSubject.complete();
    this.errorSubject.complete();
  }

  private bindStoreData(): void {
    this.store
      .select(selectBookmarkListLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => this.loadingSubject.next(loading));

    this.store
      .select(selectBookmarkError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => this.errorSubject.next(error));

    this.store
      .select(selectBookmarks)
      .pipe(takeUntil(this.destroy$))
      .subscribe((bookmarks) => {
        this.bookmarks = bookmarks || [];
        this.filterItems();
      });

    this.store
      .select(selectBookmarkCountByTypeMap)
      .pipe(takeUntil(this.destroy$))
      .subscribe((countMap) => {
        this.bookmarkCountByType = countMap || {};
      });

    this.store
      .select(selectBookmarkDeleteLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.deleteLoading = loading;
      });

    this.actions$
      .pipe(ofType(deleteBookmarkSuccess), takeUntil(this.destroy$))
      .subscribe(() => {
        this.deletingBookmarkId = null;
        this.isDeleteConfirmOpen = false;
        this.selectedBookmarkForDelete = null;
        this.loadBookmarkCounts();
        this.loadBookmarks();
      });

    this.actions$
      .pipe(ofType(deleteBookmarkFailure), takeUntil(this.destroy$))
      .subscribe(() => {
        this.deletingBookmarkId = null;
      });
  }

  private bindAuthUser(): void {
    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (!user?.id) {
          this.userId = null;
          this.userRole = null;
          this.bookmarks = [];
          this.filteredBookmarks = [];
          return;
        }

        this.userRole = user.role || null;

        if (this.userId !== user.id) {
          this.userId = user.id;
          this.loadBookmarkCounts();
          this.loadBookmarks();
        }
      });
  }

  private loadBookmarkCounts(): void {
    if (!this.userId) {
      return;
    }

    this.filterOptions.forEach((option) => {
      this.store.dispatch(
        countBookmarksByUserIdAndType({
          payload: {
            userId: this.userId!,
            bookmarkType: option.type,
          },
        }),
      );
    });
  }

  onFilterChange(type: BookmarkType): void {
    if (this.activeFilter === type) {
      return;
    }

    this.activeFilter = type;
    this.searchTerm = '';
    this.loadBookmarks();
  }

  loadBookmarks(page: number = 0): void {
    if (!this.userId) {
      return;
    }

    this.store.dispatch(
      getAllBookmarksByUserIdAndType({
        payload: {
          userId: this.userId,
          bookmarkType: this.activeFilter,
          page,
          size: this.pageSize,
        },
      }),
    );
  }

  filterItems(): void {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      this.filteredBookmarks = [...this.bookmarks];
      return;
    }

    this.filteredBookmarks = this.bookmarks.filter((bookmark) =>
      [
        bookmark.id,
        bookmark.targetId,
        bookmark.bookmarkType,
        bookmark.savedAt,
        bookmark.targetName,
      ]
        .map((value) => String(value).toLowerCase())
        .some((value) => value.includes(term)),
    );
  }

  viewItem(bookmark: BookmarkWithNameResponse): void {
    if (bookmark.bookmarkType === BookmarkType.LEGAL_DOCUMENT) {
      this.router.navigate(['/legalDocumentDetail', bookmark.targetId]);
      return;
    }

    if (
      bookmark.bookmarkType === BookmarkType.LEGAL_SCENARIO ||
      bookmark.bookmarkType === BookmarkType.PRECEDENT
    ) {
      this.router.navigate([this.getLegalScenarioRouteByRole()]);
      return;
    }

    this.router.navigate(['/ai-consultation'], {
      queryParams: { sessionId: bookmark.targetId },
    });
  }

  openDeleteConfirm(bookmark: BookmarkWithNameResponse): void {
    if (this.deleteLoading) {
      return;
    }

    this.selectedBookmarkForDelete = bookmark;
    this.isDeleteConfirmOpen = true;
  }

  closeDeleteConfirm(): void {
    if (this.deleteLoading) {
      return;
    }

    this.isDeleteConfirmOpen = false;
    this.selectedBookmarkForDelete = null;
  }

  confirmDeleteBookmark(): void {
    if (!this.selectedBookmarkForDelete || this.deleteLoading) {
      return;
    }

    this.deletingBookmarkId = this.selectedBookmarkForDelete.id;
    this.store.dispatch(
      deleteBookmark({
        payload: {
          bookmarkId: this.selectedBookmarkForDelete.id,
        },
      }),
    );
  }

  getTypeBadgeClass(type: BookmarkType): string {
    const styleMap: Record<BookmarkType, string> = {
      [BookmarkType.LEGAL_SCENARIO]: 'bg-sky-100 text-sky-700',
      [BookmarkType.LEGAL_DOCUMENT]: 'bg-emerald-100 text-emerald-700',
      [BookmarkType.PRECEDENT]: 'bg-violet-100 text-violet-700',
      [BookmarkType.QUERY_SESSION]: 'bg-amber-100 text-amber-700',
    };

    return styleMap[type] || 'bg-gray-100 text-gray-700';
  }

  getTypeLabel(type: BookmarkType): string {
    const labels: Record<BookmarkType, string> = {
      [BookmarkType.LEGAL_DOCUMENT]: 'Văn bản',
      [BookmarkType.PRECEDENT]: 'Án lệ',
      [BookmarkType.QUERY_SESSION]: 'Câu trả lời AI',
      [BookmarkType.LEGAL_SCENARIO]: 'Kịch bản',
    };

    return labels[type] || type;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) {
      return '--';
    }

    const normalized = dateStr.replace(' ', 'T');
    let date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
      const datePart = normalized.split('T')[0];
      const [year, month, day] = datePart.split('-').map(Number);

      if (!year || !month || !day) {
        return dateStr;
      }

      date = new Date(year, month - 1, day);
    }

    if (Number.isNaN(date.getTime())) {
      return dateStr;
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    const diffDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffDays === 0) return 'Hôm nay';
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays < 7 && diffDays > 1) return `${diffDays} ngày trước`;

    return date.toLocaleDateString('vi-VN');
  }

  retry(): void {
    this.errorSubject.next(null);
    this.loadBookmarkCounts();
    this.loadBookmarks();
  }

  getBookmarkCount(type: BookmarkType): number {
    return this.bookmarkCountByType[type] || 0;
  }

  trackByBookmarkId(_: number, item: BookmarkWithNameResponse): number {
    return item.id;
  }

  private getLegalScenarioRouteByRole(): string {
    if (this.userRole === 'EXPERT') {
      return '/legal-scenarios';
    }

    if (this.userRole === 'USER') {
      return '/user-situation';
    }

    return '/legal-situation';
  }
}

interface FilterOption {
  type: BookmarkType;
  label: string;
  icon: string;
  description: string;
}
