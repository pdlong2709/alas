import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  HostListener,
  ElementRef,
} from '@angular/core';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LoadingService } from '@core/loading/loading.service';
import {
  LayoutDashboard,
  Users,
  FileText,
  Scale,
  Shield,
  Bell,
  BellRing,
  BellOff,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LogOut,
  Lock,
  User,
  Bookmark,
  Menu,
  X,
  Home,
  Database,
  FileBarChart,
  Network,
  FilePlus,
  Send,
  Bot,
  MessageSquare,
  CheckCircle,
  XCircle,
  LucideIconProvider,
  LUCIDE_ICONS,
  LucideAngularModule,
  Loader,
  Loader2,
} from 'lucide-angular';

import { UserDetailResponse } from '@features/models/user.model';
import { Notification } from '@features/models/notification.model';
import {
  LogoutDialogComponent,
  LogoutDialogData,
} from '../logout-dialog/logout-dialog.component';
import { ChangePasswordComponent } from '@features/auth/change-password/page/change-password.component';
import {
  selectAuthUser,
  selectIsInitialized,
} from '../../../features/auth/login/store/auth.selector';
import { logout } from '../../../features/auth/login/store/auth.action';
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
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    LucideAngularModule,
    MatDialogModule,
  ],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss'],
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        LayoutDashboard,
        Users,
        FileText,
        Scale,
        Shield,
        Bell,
        BellRing,
        BellOff,
        ChevronLeft,
        ChevronRight,
        ChevronDown,
        ChevronUp,
        LogOut,
        Lock,
        User,
        Bookmark,
        Menu,
        X,
        Home,
        Database,
        FileBarChart,
        Network,
        Loader2,
        FilePlus,
        Send,
        Bot,
        MessageSquare,
        CheckCircle,
        XCircle,
      }),
    },
  ],
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private platformId = inject(PLATFORM_ID);
  private elementRef = inject(ElementRef);
  private loadingService = inject(LoadingService);
  private destroy$ = new Subject<void>();

  isSidebarCollapsed = false;
  isUserDropdownOpen = false;
  isNotificationOpen = false;
  mobileSidebarOpen = false;
  isMobile = false;

  isLoading = false;
  loadingMessage = 'Đang xử lý, vui lòng đợi it phút...';

  userProfile?: UserDetailResponse;
  unreadCount = 0;
  notifications: Notification[] = [];
  currentPageTitle = 'Dashboard';

  navigation: NavItem[] = [
    { name: 'Dashboard', icon: 'layout-dashboard', href: '/admin/dashboard' },
    { name: 'Người dùng', icon: 'users', href: '/admin/user-management' },
    {
      name: 'Văn bản pháp luật',
      icon: 'file-text',
      href: '/admin/legal-document-management',
    },
    {
      name: 'Quan hệ văn bản',
      icon: 'network',
      href: '/admin/relation-document',
    },
    {
      name: 'Kịch bản pháp lý',
      icon: 'scale',
      href: '/admin/legal-scenario-management',
    },
    { name: 'Chính sách', icon: 'shield', href: '/admin/policy-management' },
    {
      name: 'Câu hỏi gợi ý',
      icon: 'message-square',
      href: '/admin/suggested-question',
    },
  ];

  ngOnInit(): void {
    this.checkMobile();

    this.loadingService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe((state) => {
        this.isLoading = state.isLoading;
        this.loadingMessage = state.message;
      });

    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) {
          this.userProfile = user;
          this.store.dispatch(
            NotificationActions.countNotificationByUser({
              payload: { userId: user.id },
            }),
          );
        }
      });

    this.store
      .select(selectTotalUnread)
      .pipe(takeUntil(this.destroy$))
      .subscribe((count) => {
        this.unreadCount = count;
      });

    this.store
      .select(selectTopNotifications)
      .pipe(takeUntil(this.destroy$))
      .subscribe((notifications) => {
        this.notifications = notifications || [];
      });

    this.router.events.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updatePageTitle();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('window:resize')
  checkMobile(): void {
    this.isMobile = window.innerWidth < 768;
    if (!this.isMobile) {
      this.mobileSidebarOpen = false;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const target = event.target as HTMLElement;
    const hostElement = this.elementRef.nativeElement as HTMLElement;

    const userWrapper = hostElement.querySelector('.user-wrapper');
    if (
      this.isUserDropdownOpen &&
      userWrapper &&
      !userWrapper.contains(target)
    ) {
      this.isUserDropdownOpen = false;
    }

    const notificationWrapper = hostElement.querySelector(
      '.notification-wrapper',
    );
    if (
      this.isNotificationOpen &&
      notificationWrapper &&
      !notificationWrapper.contains(target)
    ) {
      this.isNotificationOpen = false;
    }
  }

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
  }

  toggleUserDropdown(): void {
    this.isUserDropdownOpen = !this.isUserDropdownOpen;
  }

  closeUserDropdown(): void {
    this.isUserDropdownOpen = false;
  }

  toggleNotification(): void {
    this.isNotificationOpen = !this.isNotificationOpen;

    if (this.isNotificationOpen && this.userProfile) {
      this.store.dispatch(
        NotificationActions.getTop5NewestNotifications({
          payload: { userId: this.userProfile.id },
        }),
      );
    }
  }

  onNotificationClick(notification: Notification): void {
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
    if (notification.redirectUrl) {
      this.router.navigateByUrl(notification.redirectUrl);
    }
  }

  viewAllNotifications(): void {
    this.isNotificationOpen = false;
    this.router.navigate(['/notifications']);
  }

  formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} giờ trước`;
    if (diffMins < 10080) return `${Math.floor(diffMins / 1440)} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  }

  getNotificationIcon(type: string): string {
    const icons: Record<string, string> = {
      SCENARIO_CREATED: 'file-plus',
      SCENARIO_SUBMITTED: 'send',
      SCENARIO_AI_COMPLETED: 'bot',
      AI_ANSWER_READY: 'message-square',
      SCENARIO_VALIDATED: 'check-circle',
      SCENARIO_REJECTED: 'x-circle',
    };
    return icons[type] || 'bell';
  }

  getNotificationBgClass(type: string): string {
    const classes: Record<string, string> = {
      SCENARIO_CREATED: 'bg-blue-100',
      SCENARIO_SUBMITTED: 'bg-amber-100',
      SCENARIO_AI_COMPLETED: 'bg-purple-100',
      AI_ANSWER_READY: 'bg-emerald-100',
      SCENARIO_VALIDATED: 'bg-green-100',
      SCENARIO_REJECTED: 'bg-red-100',
    };
    return classes[type] || 'bg-gray-100';
  }

  getAvatarFallback(): string {
    if (!this.userProfile?.fullName) return 'A';
    return this.userProfile.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  updatePageTitle(): void {
    const currentUrl = this.router.url;
    const matchedItem = this.navigation.find((item) =>
      currentUrl.includes(item.href),
    );
    this.currentPageTitle = matchedItem?.name || 'Dashboard';
  }

  openChangePasswordDialog(): void {
    this.isUserDropdownOpen = false;
    this.dialog.open(ChangePasswordComponent, {
      width: '400px',
      disableClose: false,
      panelClass: 'change-password-dialog-panel',
    });
  }

  logout(): void {
    this.isUserDropdownOpen = false;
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
        this.store.dispatch(logout());
        this.store.dispatch(NotificationActions.clearNotificationState());
        this.router.navigate(['/login'], {
          queryParams: { logout: 'true' },
          replaceUrl: true,
        });
      }
    });
  }
}
