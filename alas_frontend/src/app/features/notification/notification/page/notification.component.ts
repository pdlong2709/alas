import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';

// Components
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { SkeletonListItemsComponent } from '@shared/components/skeleton';

// Lucide Icons
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Bell,
  BellRing,
  BellOff,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Home,
  FilePlus,
  Send,
  MessageCircle,
  ThumbsUp,
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  Tag,
  Hash,
  Target,
  Circle,
  CheckCheck,
  ArrowRight,
  Type,
  MessageSquare,
} from 'lucide-angular';

// Models
import { Notification } from '@features/models/notification.model';
import { FilterNotificationRequest } from '@features/models/notification.model';

// Store
import * as NotificationActions from '../store/notification.action';
import {
  selectNotifications,
  selectNotificationCounts,
  selectPageInfo,
  selectIsLoading,
  selectHasActiveFilters,
  selectTotalUnread,
  selectSelectedNotification,
  selectFilters,
} from '../store/notification.selector';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';

// Enums
import { PageInfo } from '@shared/models/api-response.model';
import { NotificationType } from '@shared/enums/notification-type.enum';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    // SkeletonListItemsComponent,
  ],
  templateUrl: './notification.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Bell,
        BellRing,
        BellOff,
        Search,
        X,
        ChevronLeft,
        ChevronRight,
        RefreshCw,
        Home,
        FilePlus,
        Send,
        MessageCircle,
        ThumbsUp,
        CheckCircle,
        XCircle,
        Eye,
        Clock,
        Tag,
        Hash,
        Target,
        Circle,
        CheckCheck,
        ArrowRight,
        Type,
        MessageSquare,
      }),
    },
  ],
})
export class NotificationComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private store = inject(Store);
  private fb = inject(FormBuilder);

  // User
  userId = 0;
  userRole: 'USER' | 'EXPERT' | 'ADMIN' = 'USER';

  // Data
  notifications: Notification[] = [];
  pageInfo: PageInfo | undefined;
  totalUnread = 0;
  totalNotifications = 0;

  // Modal
  showDetailModal = false;
  selectedNotification: Notification | null = null;

  // Filter form
  filterForm = this.fb.group({
    keyword: [''],
    isRead: [''],
    createdFrom: [''],
    createdTo: [''],
  });

  // Pagination
  currentPage = 1;
  pageSize = 10;

  // Subscriptions
  private subscriptions: Subscription[] = [];

  // Selectors
  notifications$ = this.store.select(selectNotifications);
  counts$ = this.store.select(selectNotificationCounts);
  pageInfo$ = this.store.select(selectPageInfo);
  isLoading$ = this.store.select(selectIsLoading);
  hasActiveFilters$ = this.store.select(selectHasActiveFilters);
  totalUnread$ = this.store.select(selectTotalUnread);
  filters$ = this.store.select(selectFilters);
  selectedNotification$ = this.store.select(selectSelectedNotification);

  ngOnInit(): void {
    this.setupSubscriptions();
    this.setupFilterListener();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  private setupSubscriptions(): void {
    this.subscriptions.push(
      this.store.select(selectAuthUser).subscribe((user) => {
        if (user) {
          this.userId = user.id;
          this.userRole = user.role;
          this.loadNotifications();
          this.loadCounts();
        }
      }),

      this.notifications$.subscribe((notifications) => {
        this.notifications = notifications || [];
      }),

      this.pageInfo$.subscribe((pageInfo) => {
        this.pageInfo = pageInfo;
        if (pageInfo) {
          this.currentPage = pageInfo.number + 1;
        }
      }),

      this.totalUnread$.subscribe((total) => {
        this.totalUnread = total;
      }),

      this.counts$.subscribe((counts) => {
        this.totalNotifications = counts?.totalNotifications || 0;
      }),

      // Temporarily disable sync from store filters to form.
      // This patchValue flow can feed full datetime strings back into date inputs,
      // then applyFilters appends time again and creates invalid payload values.
      // this.filters$.subscribe((filters) => {
      //   this.filterForm.patchValue(
      //     {
      //       keyword: filters.keyword || '',
      //       isRead: filters.isRead !== null ? String(filters.isRead) : '',
      //       createdFrom: filters.createdFrom || '',
      //       createdTo: filters.createdTo || '',
      //     },
      //     { emitEvent: false },
      //   );
      // }),

      this.selectedNotification$.subscribe((notification) => {
        if (notification) {
          this.selectedNotification = notification;
        }
      }),
    );
  }

  private setupFilterListener(): void {
    this.subscriptions.push(
      this.filterForm.valueChanges
        .pipe(debounceTime(500), distinctUntilChanged())
        .subscribe(() => {
          this.applyFilters();
        }),
    );
  }

  // Load data methods
  loadNotifications(): void {
    this.store.dispatch(
      NotificationActions.getAllNotificationsByUser({
        payload: {
          userId: this.userId,
          page: this.currentPage - 1,
          size: this.pageSize,
        },
      }),
    );
  }

  loadCounts(): void {
    this.store.dispatch(
      NotificationActions.countNotificationByUser({
        payload: { userId: this.userId },
      }),
    );
  }

  // Filter methods
  applyFilters(): void {
    this.currentPage = 1;

    const filterPayload: FilterNotificationRequest = {
      userId: this.userId,
      keyword: this.filterForm.get('keyword')?.value || null,
      isRead:
        this.filterForm.get('isRead')?.value !== ''
          ? this.filterForm.get('isRead')?.value === 'true'
          : null,
      createdFrom: this.toApiDateTime(
        this.filterForm.get('createdFrom')?.value,
        false,
      ),
      createdTo: this.toApiDateTime(
        this.filterForm.get('createdTo')?.value,
        true,
      ),
      page: 0,
      size: this.pageSize,
    };

    this.store.dispatch(
      NotificationActions.filterNotifications({ payload: filterPayload }),
    );
  }

  clearKeyword(): void {
    this.filterForm.patchValue({ keyword: '' });
  }

  clearFilters(): void {
    this.filterForm.reset({
      keyword: '',
      isRead: '',
      createdFrom: '',
      createdTo: '',
    });
    this.store.dispatch(NotificationActions.clearFilters());
    this.currentPage = 1;
    this.loadNotifications();
  }

  // Pagination
  get pageNumbers(): number[] {
    const pages: number[] = [];
    const totalPages = this.pageInfo?.totalPages || 1;
    const maxVisible = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  goToPage(page: number): void {
    if (
      page >= 1 &&
      page <= (this.pageInfo?.totalPages || 1) &&
      page !== this.currentPage
    ) {
      this.currentPage = page;

      if (this.hasActiveFilters) {
        const filterPayload: FilterNotificationRequest = {
          userId: this.userId,
          keyword: this.filterForm.get('keyword')?.value || null,
          isRead:
            this.filterForm.get('isRead')?.value !== ''
              ? this.filterForm.get('isRead')?.value === 'true'
              : null,
          createdFrom: this.toApiDateTime(
            this.filterForm.get('createdFrom')?.value,
            false,
          ),
          createdTo: this.toApiDateTime(
            this.filterForm.get('createdTo')?.value,
            true,
          ),
          page: this.currentPage - 1,
          size: this.pageSize,
        };
        this.store.dispatch(
          NotificationActions.filterNotifications({ payload: filterPayload }),
        );
      } else {
        this.store.dispatch(
          NotificationActions.getAllNotificationsByUser({
            payload: {
              userId: this.userId,
              page: this.currentPage - 1,
              size: this.pageSize,
            },
          }),
        );
      }
    }
  }

  // Actions
  refreshNotifications(): void {
    this.currentPage = 1;
    this.clearFilters();
    this.loadCounts();
  }

  goToHome(): void {
    this.router.navigate(['/expert-home']);
  }

  isAdmin(): boolean {
    return this.userRole === 'ADMIN';
  }

  /**
   * FIX: Mở modal chi tiết và markAsRead ngay khi click nếu chưa đọc
   * Đồng thời hiển thị toast message từ BE trả về
   */
  viewNotificationDetail(notification: Notification): void {
    // Gọi markAsRead ngay lập tức nếu chưa đọc
    if (!notification.isRead) {
      this.store.dispatch(
        NotificationActions.markAsReadFromHeader({
          payload: {
            userId: this.userId,
            notificationId: notification.id,
          },
        }),
      );
    }

    // Gọi API detail để lấy thông tin chi tiết hiển thị trong modal
    this.store.dispatch(
      NotificationActions.getNotificationDetail({
        payload: {
          userId: this.userId,
          notificationId: notification.id,
        },
      }),
    );

    this.showDetailModal = true;
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedNotification = null;
  }

  navigateToTarget(): void {
    if (!this.selectedNotification) return;

    const { targetType, targetId, redirectUrl } = this.selectedNotification;

    if (targetType === 'QUERY_SESSION') {
      this.router.navigate(['/ai-consultation'], {
        queryParams: { sessionId: targetId },
      });
      this.closeDetailModal();
      return;
    }

    if (targetType === 'AI_ANSWER') {
      const sessionId = this.extractSessionIdFromUrl(redirectUrl);
      this.router.navigate(['/ai-consultation'], {
        queryParams: { sessionId: sessionId ?? '', aiAnswerId: targetId },
      });
      this.closeDetailModal();
      return;
    }

    // EXPERT_REVIEW - mở modal chi tiết
    if (targetType === 'EXPERT_REVIEW') {
      this.router.navigate(['/expert/review-ai'], {
        queryParams: { openDetailModal: 'true', reviewId: targetId },
      });
      this.closeDetailModal();
      return;
    }

    if (redirectUrl) {
      this.router.navigateByUrl(redirectUrl);
      this.closeDetailModal();
    }
  }

  private extractSessionIdFromUrl(url: string): number | null {
    if (!url) return null;
    const match = url.match(/[?&]sessionId=(\d+)/);
    return match ? +match[1] : null;
  }

  // Helper methods
  maxDateInput(input: 'createdFrom' | 'createdTo'): string {
    const today = new Date().toISOString().split('T')[0];
    if (input === 'createdFrom') {
      return this.getDatePart(this.filterForm.get('createdTo')?.value) || today;
    }
    return today;
  }

  minDateInput(input: 'createdFrom' | 'createdTo'): string {
    if (input === 'createdTo') {
      return (
        this.getDatePart(this.filterForm.get('createdFrom')?.value) ||
        '1900-01-01'
      );
    }
    return '1900-01-01';
  }

  get hasActiveFilters(): boolean {
    const form = this.filterForm.value;
    return !!(
      form.keyword ||
      form.isRead ||
      form.createdFrom ||
      form.createdTo
    );
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 10) return 'Vừa xong';
    if (diffSec < 60) return `${diffSec} giây trước`;
    if (diffMin < 60) return `${diffMin} phút trước`;
    if (diffHour < 24) return `${diffHour} giờ trước`;
    if (diffDay === 1) return 'Hôm qua';
    if (diffDay < 7) return `${diffDay} ngày trước`;

    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  getTargetTypeLabel(type: string): string {
    const map: Record<string, string> = {
      LEGAL_SCENARIO: 'Tình huống pháp lý',
      AI_ANSWER: 'Câu trả lời AI',
    };
    return map[type] || type;
  }

  getNotificationTypeLabel(type: string): string {
    const map: Record<NotificationType, string> = {
      USER_PROFILE_UPDATED: 'Cập nhật hồ sơ người dùng',
      EXPERT_PROFILE_UPDATED: 'Cập nhật hồ sơ chuyên gia',
      SCENARIO_CREATED: 'Tạo tình huống pháp lý',
      SCENARIO_SUBMITTED: 'Gửi tình huống pháp lý',
      SCENARIO_ASSIGNED_TO_AI: 'Phân công AI xử lý tình huống',
      SCENARIO_AI_COMPLETED: 'AI hoàn tất xử lý tình huống',
      SCENARIO_CANCELLED: 'Hủy tình huống pháp lý',
      SCENARIO_APPROVED_DELETED: 'Xóa tình huống đã duyệt',
      SCENARIO_REJECT_DELETED: 'Xóa tình huống bị từ chối',
      SCENARIO_APPROVED_UNASSIGN: 'Bỏ gán tình huống đã duyệt',
      SCENARIO_REJECT_UNASSIGN: 'Bỏ gán tình huống bị từ chối',
      SCENARIO_MARKED: 'Đánh dấu tình huống',
      AI_ANSWER_READY: 'Câu trả lời AI đã sẵn sàng',
      AI_ANSWER_FEEDBACK_RECEIVED: 'Đã nhận phản hồi câu trả lời AI',
      AI_ANSWER_BOOKMARKED: 'Đã đánh dấu câu trả lời AI',
      QUERY_SESSION_CREATED: 'Tạo phiên tư vấn',
      QUERY_SESSION_UPDATED: 'Cập nhật phiên tư vấn',
      QUERY_SESSION_DELETED: 'Xóa phiên tư vấn',
      QUERY_SESSION_CLOSED: 'Đóng phiên tư vấn',
      QUERY_SESSION_BOOKMARKED: 'Đánh dấu phiên tư vấn',
      FEEDBACK_CREATED: 'Tạo phản hồi',
      DOCUMENT_UPDATED: 'Cập nhật văn bản pháp luật',
      ARTICLE_UPDATED: 'Cập nhật điều luật',
      PRECEDENT_UPDATED: 'Cập nhật án lệ',
      DOCUMENT_BOOKMARKED: 'Đánh dấu văn bản pháp luật',
      NEW_POLICY_VERSION: 'Phiên bản chính sách mới',
      EXPERT_REVIEW_REQUEST: 'Yêu cầu đánh giá chuyên gia',
      EXPERT_REVIEW_COMPLETED: 'Hoàn tất đánh giá chuyên gia',
      SYSTEM: 'Thông báo hệ thống',
    };
    return map[type as NotificationType] || type;
  }

  getIconName(type: string): string {
    const map: Record<string, string> = {
      SCENARIO_CREATED: 'file-plus',
      SCENARIO_SUBMITTED: 'send',
      SCENARIO_AI_COMPLETED: 'message-circle',
      AI_ANSWER_READY: 'message-circle',
      AI_ANSWER_FEEDBACK_RECEIVED: 'thumbs-up',
      SCENARIO_VALIDATED: 'check-circle',
      SCENARIO_REJECTED: 'x-circle',
    };
    return map[type] || 'bell';
  }

  getIconBackgroundClass(type: string): string {
    const map: Record<string, string> = {
      SCENARIO_CREATED: 'bg-blue-100',
      SCENARIO_SUBMITTED: 'bg-amber-100',
      SCENARIO_AI_COMPLETED: 'bg-purple-100',
      AI_ANSWER_READY: 'bg-emerald-100',
      AI_ANSWER_FEEDBACK_RECEIVED: 'bg-teal-100',
      SCENARIO_VALIDATED: 'bg-green-100',
      SCENARIO_REJECTED: 'bg-red-100',
    };
    return map[type] || 'bg-slate-100';
  }

  getIconColorClass(type: string): string {
    const map: Record<string, string> = {
      SCENARIO_CREATED: 'text-blue-600',
      SCENARIO_SUBMITTED: 'text-amber-600',
      SCENARIO_AI_COMPLETED: 'text-purple-600',
      AI_ANSWER_READY: 'text-emerald-600',
      AI_ANSWER_FEEDBACK_RECEIVED: 'text-teal-600',
      SCENARIO_VALIDATED: 'text-green-600',
      SCENARIO_REJECTED: 'text-red-600',
    };
    return map[type] || 'text-slate-600';
  }

  getUnreadPercentage(): number {
    if (this.totalNotifications === 0) return 0;
    return (this.totalUnread / this.totalNotifications) * 100;
  }

  markAllAsRead(): void {
    this.store.dispatch(
      NotificationActions.markAllAsRead({
        payload: { userId: this.userId },
      }),
    );
  }

  private toApiDateTime(
    value: string | null | undefined,
    isEndOfDay: boolean,
  ): string | null {
    const datePart = this.getDatePart(value);
    if (!datePart) {
      return null;
    }
    return `${datePart}${isEndOfDay ? 'T23:59:59' : 'T00:00:00'}`;
  }

  private getDatePart(value: string | null | undefined): string | null {
    if (!value) {
      return null;
    }
    return value.split('T')[0] || null;
  }
}
