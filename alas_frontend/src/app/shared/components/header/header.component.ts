// shared/components/header/header.component.ts
import { CommonModule } from '@angular/common';
import {
  Component,
  HostListener,
  Input,
  OnInit,
  OnDestroy,
  ElementRef,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Home,
  Sparkles,
  FileText,
  Shield,
  Users,
  LayoutDashboard,
  MessageCircle,
  Clock,
  Folder,
  User,
  Search,
  Bell,
  BellOff,
  BellRing,
  Menu,
  X,
  ChevronDown,
  ChevronUp,
  Lock,
  LogOut,
  Columns,
  Bookmark,
  Bot,
  Scale,
  Tags,
  History,
  FilePlus,
  Edit2,
  Send,
  Link2,
  Gavel,
  BookOpen,
  Award,
  Star,
  BadgeCheck,
  Zap,
  Library,
  BarChart3,
  Database,
  CheckCircle,
  AlertCircle,
  Calendar,
  ChevronRight,
  FileBarChart,
  Building,
  ThumbsUp,
  MessageSquare,
  CheckSquare,
  XSquare,
  GitCompare,
} from 'lucide-angular';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { isPlatformBrowser } from '@angular/common';

import { UserDetailResponse } from '@features/models/user.model';
import { Notification } from '@features/models/notification.model';
import { AuthProvider } from '@shared/enums/auth-provider.enum';
import {
  LogoutDialogComponent,
  LogoutDialogData,
} from '../logout-dialog/logout-dialog.component';
import { ChangePasswordComponent } from '../../../features/auth/change-password/page/change-password.component';
import {
  selectAuthUser,
  selectIsInitialized,
} from '../../../features/auth/login/store/auth.selector';
import { logout } from '../../../features/auth/login/store/auth.action';

// Notification Actions & Selectors
import * as NotificationActions from '../../../features/notification/notification/store/notification.action';
import {
  selectTotalUnread,
  selectTopNotifications,
} from '../../../features/notification/notification/store/notification.selector';

interface NavItem {
  name: string;
  icon: string;
  href: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    MatDialogModule,
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Home,
        Sparkles,
        FileText,
        Shield,
        Users,
        LayoutDashboard,
        MessageCircle,
        Clock,
        Folder,
        Columns,
        Bookmark,
        User,
        Search,
        Bell,
        BellOff,
        BellRing,
        Menu,
        X,
        ChevronDown,
        ChevronUp,
        Lock,
        LogOut,
        Bot,
        Scale,
        Tags,
        History,
        FilePlus,
        Edit2,
        Send,
        Link2,
        Gavel,
        BookOpen,
        Award,
        Star,
        BadgeCheck,
        Zap,
        Library,
        BarChart3,
        Database,
        CheckCircle,
        AlertCircle,
        Calendar,
        ChevronRight,
        FileBarChart,
        Building,
        ThumbsUp,
        MessageSquare,
        CheckSquare,
        XSquare,
        GitCompare,
      }),
    },
  ],
})
export class HeaderComponent implements OnInit, OnDestroy {
  readonly AuthProvider = AuthProvider;

  private store = inject(Store);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  private dialog = inject(MatDialog);
  private platformId = inject(PLATFORM_ID);

  @Input() userType: 'guest' | 'user' | 'expert' | 'admin' = 'guest';
  @Input() userProfile?: UserDetailResponse;

  isScrolled = false;
  mobileOpen = false;
  isUserDropdownOpen = false;
  isNotificationOpen = false;
  isAuthReady = false;

  // Notification data
  unreadCount = 0;
  notifications: Notification[] = [];

  private subscriptions: Subscription[] = [];

  navigation: Record<string, NavItem[]> = {
    guest: [
      { name: 'Trang chủ', icon: 'home', href: '/home' },
      { name: 'Kịch bản', icon: 'file-text', href: '/legal-situation' },
      { name: 'Luật', icon: 'shield', href: '/legalDocument' },
      { name: 'Về chúng tôi', icon: 'users', href: '/about-us' },
    ],
    user: [
      { name: 'Tổng quan', icon: 'layout-dashboard', href: '/user-home' },
      { name: 'Tư vấn', icon: 'bot', href: '/ai-consultation' },
      { name: 'Kịch bản', icon: 'file-text', href: '/user-situation' },
      { name: 'Luật', icon: 'book-open', href: '/legalDocument' },
      { name: 'Tài liệu đã lưu', icon: 'git-compare', href: '/bookmark' },
    ],
    expert: [
      { name: 'Tổng quan', icon: 'layout-dashboard', href: '/expert-home' },
      { name: 'Kịch bản', icon: 'file-text', href: '/legal-scenarios' },
      { name: 'Đánh giá AI', icon: 'bot', href: '/expert/review-ai' },
      { name: 'Kho dữ liệu', icon: 'scale', href: '/expert/legal-documents' },
      {
        name: 'Quản lý kịch bản',
        icon: 'library',
        href: '/expert/legal-case-management',
      },
    ],
    admin: [
      { name: 'Dashboard', icon: 'layout-dashboard', href: '/admin/dashboard' },
      { name: 'Người dùng', icon: 'users', href: '/admin/user-management' },
      {
        name: 'Văn bản pháp luật',
        icon: 'file-text',
        href: '/admin/legal-document-management',
      },
      {
        name: 'Kịch bản',
        icon: 'folder',
        href: '/admin/legal-scenario-management',
      },
      { name: 'Chính sách', icon: 'shield', href: '/admin/policy-management' },
    ],
  };

  ngOnInit() {
    this.setupSubscriptions();
    this.setupClickOutsideListener();
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    if (isPlatformBrowser(this.platformId)) {
      document.removeEventListener('click', this.clickOutsideHandler);
    }
    this.store.dispatch(NotificationActions.clearNotificationState());
  }

  private setupSubscriptions() {
    // Auth initialized
    this.subscriptions.push(
      this.store.select(selectIsInitialized).subscribe((initialized) => {
        this.isAuthReady = initialized;
      }),
    );

    // Auth user
    this.subscriptions.push(
      this.store.select(selectAuthUser).subscribe((user) => {
        if (user) {
          this.userProfile = user;
          this.userType =
            user.role === 'ADMIN'
              ? 'admin'
              : user.role === 'EXPERT'
                ? 'expert'
                : 'user';

          // Load notification counts when user logs in
          this.store.dispatch(
            NotificationActions.countNotificationByUser({
              payload: { userId: user.id },
            }),
          );
        }
      }),
    );

    // Unread count
    this.subscriptions.push(
      this.store.select(selectTotalUnread).subscribe((count) => {
        this.unreadCount = count;
      }),
    );

    // Top notifications
    this.subscriptions.push(
      this.store.select(selectTopNotifications).subscribe((notifications) => {
        this.notifications = notifications || [];
      }),
    );
  }

  private setupClickOutsideListener() {
    if (isPlatformBrowser(this.platformId)) {
      document.addEventListener('click', this.clickOutsideHandler.bind(this));
    }
  }

  private clickOutsideHandler(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const headerElement = this.elementRef.nativeElement;

    // Close user dropdown if click outside
    if (this.isUserDropdownOpen) {
      const userButton = headerElement.querySelector('[data-user-button]');
      const userDropdown = headerElement.querySelector('[data-user-dropdown]');

      if (
        userButton &&
        !userButton.contains(target) &&
        userDropdown &&
        !userDropdown.contains(target)
      ) {
        this.isUserDropdownOpen = false;
      }
    }

    // Close notification dropdown if click outside
    if (this.isNotificationOpen) {
      const notificationButton = headerElement.querySelector(
        '[data-notification-button]',
      );
      const notificationDropdown = headerElement.querySelector(
        '[data-notification-dropdown]',
      );

      if (
        notificationButton &&
        !notificationButton.contains(target) &&
        notificationDropdown &&
        !notificationDropdown.contains(target)
      ) {
        this.isNotificationOpen = false;
      }
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled = window.scrollY > 10;
  }

  toggleNotification() {
    this.isNotificationOpen = !this.isNotificationOpen;

    // Load top 5 notifications when opening dropdown
    if (this.isNotificationOpen && this.userProfile) {
      this.store.dispatch(
        NotificationActions.getTop5NewestNotifications({
          payload: { userId: this.userProfile.id },
        }),
      );
    }
  }

  onViewAllNotifications() {
    this.isNotificationOpen = false;
    this.router.navigate(['/notifications']);
  }

  onNotificationItemClick(notification: Notification, event: Event) {
    event.stopPropagation();

    if (!notification.isRead && this.userProfile) {
      this.store.dispatch(
        NotificationActions.markAsReadFromHeader({
          payload: {
            userId: this.userProfile.id,
            notificationId: notification.id,
          },
        }),
      );
    }

    this.isNotificationOpen = false;

    const { targetType, targetId, redirectUrl } = notification;

    if (targetType === 'QUERY_SESSION') {
      this.router.navigate(['/ai-consultation'], {
        queryParams: { sessionId: targetId },
      });
      return;
    }

    if (targetType === 'AI_ANSWER') {
      const sessionId = this.extractSessionIdFromUrl(redirectUrl);
      this.router.navigate(['/ai-consultation'], {
        queryParams: { sessionId: sessionId ?? '', aiAnswerId: targetId },
      });
      return;
    }

    if (targetType === 'EXPERT_REVIEW') {
      this.router.navigate(['/expert/review-ai'], {
        queryParams: { openDetailModal: 'true', reviewId: targetId },
      });
      return;
    }

    if (redirectUrl) {
      this.router.navigateByUrl(redirectUrl);
    }
  }

  private extractSessionIdFromUrl(url: string): number | null {
    if (!url) return null;
    const match = url.match(/[?&]sessionId=(\d+)/);
    return match ? +match[1] : null;
  }

  toggleUserDropdown(event: Event) {
    event.stopPropagation();
    this.isUserDropdownOpen = !this.isUserDropdownOpen;
  }

  closeAllMenus() {
    this.mobileOpen = false;
    this.isUserDropdownOpen = false;
    this.isNotificationOpen = false;
  }

  toggleMobileMenu() {
    this.mobileOpen = !this.mobileOpen;
    if (this.mobileOpen) {
      this.isUserDropdownOpen = false;
      this.isNotificationOpen = false;
    }
  }

  getAvatarFallback(): string {
    if (!this.userProfile?.fullName) return 'G';
    return this.userProfile.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  getUserTypeLabel(): string {
    return (
      {
        guest: 'Khách',
        user: 'Người dùng',
        expert: 'Chuyên gia',
        admin: 'Admin',
      }[this.userType] || 'Khách'
    );
  }

  formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';

    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays < 7) return `${diffDays} ngày trước`;

    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  getNotificationIcon(type: string): string {
    const icons: Record<string, string> = {
      SCENARIO_CREATED: 'file-plus',
      SCENARIO_SUBMITTED: 'send',
      SCENARIO_AI_COMPLETED: 'bot',
      AI_ANSWER_READY: 'message-square',
      AI_ANSWER_FEEDBACK_RECEIVED: 'thumbs-up',
      SCENARIO_VALIDATED: 'check-circle',
      SCENARIO_REJECTED: 'x-circle',
    };
    return icons[type] || 'bell';
  }

  getNotificationColor(type: string): string {
    const colors: Record<string, string> = {
      SCENARIO_CREATED: 'text-blue-500',
      SCENARIO_SUBMITTED: 'text-amber-500',
      SCENARIO_AI_COMPLETED: 'text-purple-500',
      AI_ANSWER_READY: 'text-emerald-500',
      AI_ANSWER_FEEDBACK_RECEIVED: 'text-teal-500',
      SCENARIO_VALIDATED: 'text-green-500',
      SCENARIO_REJECTED: 'text-red-500',
    };
    return colors[type] || 'text-gray-500';
  }

  getNotificationBgClass(type: string): string {
    const classes: Record<string, string> = {
      SCENARIO_CREATED: 'bg-blue-50',
      SCENARIO_SUBMITTED: 'bg-amber-50',
      SCENARIO_AI_COMPLETED: 'bg-purple-50',
      AI_ANSWER_READY: 'bg-emerald-50',
      AI_ANSWER_FEEDBACK_RECEIVED: 'bg-teal-50',
      SCENARIO_VALIDATED: 'bg-green-50',
      SCENARIO_REJECTED: 'bg-red-50',
    };
    return classes[type] || 'bg-gray-50';
  }

  getNotificationTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      SCENARIO_CREATED: 'Tạo mới',
      SCENARIO_SUBMITTED: 'Gửi duyệt',
      SCENARIO_AI_COMPLETED: 'AI xử lý',
      AI_ANSWER_READY: 'Trả lời AI',
      AI_ANSWER_FEEDBACK_RECEIVED: 'Phản hồi',
      SCENARIO_VALIDATED: 'Đã duyệt',
      SCENARIO_REJECTED: 'Từ chối',
    };
    return labels[type] || 'Thông báo';
  }

  openChangePasswordDialog(): void {
    this.closeAllMenus();
    this.dialog.open(ChangePasswordComponent, {
      width: '400px',
      disableClose: false,
      panelClass: 'change-password-dialog-panel',
    });
  }

  logout(): void {
    this.closeAllMenus();

    const dialogData: LogoutDialogData = {
      title: 'Xác nhận đăng xuất',
      message: 'Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?',
      confirmButtonText: 'Đăng xuất',
      cancelButtonText: 'Hủy',
      confirmButtonColor: 'warn',
    };

    const dialogRef = this.dialog.open(LogoutDialogComponent, {
      width: '400px',
      disableClose: true,
      panelClass: 'confirmation-dialog-panel',
      data: dialogData,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.performLogout();
      }
    });
  }

  private performLogout(): void {
    this.store.dispatch(logout());
    this.store.dispatch(NotificationActions.clearNotificationState());
    this.router.navigate(['/login'], {
      queryParams: { logout: 'true' },
      replaceUrl: true,
    });
  }
}
