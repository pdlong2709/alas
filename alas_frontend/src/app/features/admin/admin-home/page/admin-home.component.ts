import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import {
  SkeletonPageHeaderComponent,
  SkeletonStatCardsComponent,
  SkeletonDetailContentComponent,
  SkeletonListItemsComponent,
} from '@shared/components/skeleton';
import { selectAuthUser } from '../../../auth/login/store/auth.selector';
import {
  selectAdminHomeLoading,
  selectAdminHomeError,
  selectDashboardStats,
  selectProcessingTimeLoading,
  selectProcessingTimeStatistics,
} from '../store/admin-home.selector';
import * as AdminHomeActions from '../store/admin-home.action';
import * as UserMgmtActions from '../../user-management/store/user-management.action';
import { selectUserStatistics, selectUserStatisticsLoading } from '../../user-management/store/user-management.selector';
import { UserStatisticResponse } from '@features/models/user.model';
import { PieChartComponent, PieChartDataItem } from '../../chart/pie-chart/pie-chart.component';
import { LineChartComponent, LineChartDataItem } from '../../chart/line-chart/line-chart.component';
import { Granularity } from '@shared/enums/granularity.enum';
import { TimeSeriesResponse } from '@features/models/admin-statistc.model';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Users,
  FileText,
  Scale,
  Shield,
  BarChart3,
  AlertCircle,
  ChevronRight,
  Activity,
  Settings,
  UserCheck,
  Clock,
  Database,
  Eye,
  Search,
  Bell,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  LayoutDashboard,
  ArrowUpRight,
  Calendar,
  RefreshCw,
  Server,
  Zap,
  PieChart,
  Globe,
  ShieldCheck,
  BookOpen,
  LogIn,
  UserPlus,
} from 'lucide-angular';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LucideAngularModule,
    SkeletonPageHeaderComponent,
    SkeletonStatCardsComponent,
    SkeletonDetailContentComponent,
    SkeletonListItemsComponent,
    PieChartComponent,
    LineChartComponent,
  ],
  templateUrl: './admin-home.component.html',
  styleUrl: './admin-home.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Users,
        FileText,
        Scale,
        Shield,
        BarChart3,
        AlertCircle,
        ChevronRight,
        Activity,
        Settings,
        UserCheck,
        Clock,
        Database,
        Eye,
        Search,
        Bell,
        Plus,
        Edit2,
        Trash2,
        CheckCircle,
        XCircle,
        TrendingUp,
        TrendingDown,
        LayoutDashboard,
        ArrowUpRight,
        Calendar,
        RefreshCw,
        Server,
        Zap,
        PieChart,
        Globe,
        ShieldCheck,
        BookOpen,
        LogIn,
        UserPlus,
      }),
    },
  ],
})
export class AdminHomeComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  adminName: string | null = '';
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  stats$!: Observable<any>;
  userStatistics$!: Observable<UserStatisticResponse | null>;
  statisticsLoading$!: Observable<boolean>;
  processingTimeLoading$!: Observable<boolean>;
  currentDate = new Date();
  selectedGranularity = Granularity.MONTH;
  processingTimeChartData: LineChartDataItem[] = [];

  granularityOptions: { label: string; value: Granularity }[] = [
    { label: 'Ngày', value: Granularity.DAY },
    { label: 'Tuần', value: Granularity.WEEK },
    { label: 'Tháng', value: Granularity.MONTH },
    { label: 'Năm', value: Granularity.YEAR },
  ];

  overviewStats = [
    { label: 'Tổng người dùng', value: 0, icon: 'users', color: 'blue', change: 'Tổng', trend: 'up' },
    { label: 'Tài khoản hoạt động', value: 0, icon: 'shield-check', color: 'green', change: 'Hiện tại', trend: 'up' },
    { label: 'Đăng nhập hôm nay', value: 0, icon: 'activity', color: 'purple', change: 'Hôm nay', trend: 'up' },
    { label: 'Tạo mới hôm nay', value: 0, icon: 'plus', color: 'orange', change: 'Hôm nay', trend: 'up' },
  ];

  // TODO: Thay thế bằng dữ liệu thật từ API
  recentActivities = [
    {
      id: 1,
      type: 'user',
      description: 'Người dùng Nguyễn Văn A đã đăng ký tài khoản mới',
      time: '5 phút trước',
      icon: 'users',
      color: 'blue',
    },
    {
      id: 2,
      type: 'document',
      description: 'Văn bản "Luật Doanh nghiệp 2020" đã được cập nhật',
      time: '30 phút trước',
      icon: 'file-text',
      color: 'green',
    },
    {
      id: 3,
      type: 'scenario',
      description: 'Tình huống "Tranh chấp hợp đồng lao động" được phê duyệt',
      time: '1 giờ trước',
      icon: 'scale',
      color: 'purple',
    },
    {
      id: 4,
      type: 'expert',
      description: 'Chuyên gia Trần Thị B đã hoàn thành xác minh hồ sơ',
      time: '2 giờ trước',
      icon: 'user-check',
      color: 'orange',
    },
    {
      id: 5,
      type: 'system',
      description: 'Hệ thống đã tự động sao lưu dữ liệu thành công',
      time: '3 giờ trước',
      icon: 'database',
      color: 'gray',
    },
  ];

  quickActions = [
    { label: 'Quản lý người dùng', description: 'Xem, thêm, sửa, xoá người dùng', icon: 'users', route: '/user-management', color: 'blue' },
    { label: 'Quản lý văn bản', description: 'Quản lý văn bản pháp luật', icon: 'file-text', route: '/legal-document-management', color: 'green' },
    { label: 'Quản lý tình huống', description: 'Quản lý tình huống pháp lý', icon: 'scale', route: '/legal-scenario-management', color: 'purple' },
    { label: 'Cài đặt hệ thống', description: 'Tuỳ chỉnh cấu hình hệ thống', icon: 'settings', route: '/admin/settings', color: 'gray' },
  ];

  // TODO: Thay thế bằng dữ liệu thật từ API
  systemStatus = [
    { label: 'API Server', status: 'online', icon: 'server', uptime: '99.9%' },
    { label: 'Database', status: 'online', icon: 'database', uptime: '99.8%' },
    { label: 'AI Engine', status: 'online', icon: 'zap', uptime: '98.5%' },
    { label: 'Search Service', status: 'online', icon: 'search', uptime: '99.7%' },
  ];

  roleDistribution: { name: string; count: number; percentage: number; color: string }[] = [];
  userRolePieData: PieChartDataItem[] = [];
  totalRoleAccounts = 0;

  constructor(private store: Store) {}

  ngOnInit(): void {
    // Lấy thông tin admin từ auth state
    this.store.select(selectAuthUser).pipe(
      takeUntil(this.destroy$)
    ).subscribe(user => {
      if (user) {
        this.adminName = user.fullName;
      }
    });

    // Kết nối với store
    this.loading$ = this.store.select(selectAdminHomeLoading);
    this.error$ = this.store.select(selectAdminHomeError);
    this.stats$ = this.store.select(selectDashboardStats);
    this.userStatistics$ = this.store.select(selectUserStatistics);
    this.statisticsLoading$ = this.store.select(selectUserStatisticsLoading);
    this.processingTimeLoading$ = this.store.select(selectProcessingTimeLoading);

    this.store.dispatch(UserMgmtActions.getUserStatistics());
    this.loadProcessingTimeStatistics(this.selectedGranularity);

    this.store
      .select(selectProcessingTimeStatistics)
      .pipe(takeUntil(this.destroy$))
      .subscribe((statistics) => {
        this.buildProcessingTimeChartData(statistics);
      });

    this.userStatistics$
      .pipe(takeUntil(this.destroy$))
      .subscribe((statistics) => {
        this.buildUserRoleDistribution(statistics);
        this.buildOverviewStats(statistics);
      });

    // TODO: Dispatch action load dashboard stats khi có API thật
    // this.store.dispatch(AdminHomeActions.loadDashboardStats());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStatColorClass(color: string): string {
    const colorMap: Record<string, string> = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-green-500 to-green-600',
      purple: 'from-purple-500 to-purple-600',
      orange: 'from-orange-500 to-orange-600',
    };
    return colorMap[color] || 'from-gray-500 to-gray-600';
  }

  getStatBgClass(color: string): string {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-50',
      green: 'bg-green-50',
      purple: 'bg-purple-50',
      orange: 'bg-orange-50',
      gray: 'bg-gray-50',
    };
    return colorMap[color] || 'bg-gray-50';
  }

  getStatIconBgClass(color: string): string {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      orange: 'bg-orange-100 text-orange-600',
      gray: 'bg-gray-100 text-gray-600',
    };
    return colorMap[color] || 'bg-gray-100 text-gray-600';
  }

  getStatTextClass(color: string): string {
    const colorMap: Record<string, string> = {
      blue: 'text-blue-600',
      green: 'text-green-600',
      purple: 'text-purple-600',
      orange: 'text-orange-600',
      gray: 'text-gray-600',
    };
    return colorMap[color] || 'text-gray-600';
  }

  getStatusClass(status: string): string {
    return status === 'online'
      ? 'bg-green-100 text-green-700'
      : 'bg-red-100 text-red-700';
  }

  getStatusDotClass(status: string): string {
    return status === 'online' ? 'bg-green-500' : 'bg-red-500';
  }

  refreshDashboard(): void {
    // TODO: Dispatch action load dashboard stats khi có API thật
    // this.store.dispatch(AdminHomeActions.loadDashboardStats());
    this.store.dispatch(UserMgmtActions.getUserStatistics());
    this.loadProcessingTimeStatistics(this.selectedGranularity);
  }

  setProcessingGranularity(granularity: Granularity): void {
    this.loadProcessingTimeStatistics(granularity);
  }

  private buildUserRoleDistribution(statistics: UserStatisticResponse | null): void {
    const distributionSource = [
      { name: 'Người dùng', count: statistics?.totalUsers ?? 0, color: '#1d4ed8' },
      { name: 'Chuyên gia', count: statistics?.totalExperts ?? 0, color: '#059669' },
      { name: 'Quản trị viên', count: statistics?.totalAdmins ?? 0, color: '#f59e0b' },
    ];

    const total = distributionSource.reduce((sum, item) => sum + item.count, 0);
    this.totalRoleAccounts = total;

    this.roleDistribution = distributionSource.map((item) => ({
      name: item.name,
      count: item.count,
      percentage: total > 0 ? Number(((item.count / total) * 100).toFixed(1)) : 0,
      color: item.color,
    }));

    this.userRolePieData = distributionSource
      .filter((item) => item.count > 0)
      .map((item) => ({
        label: item.name,
        value: item.count,
        color: item.color,
      }));
  }

  private buildOverviewStats(statistics: UserStatisticResponse | null): void {
    this.overviewStats = [
      {
        label: 'Tổng người dùng',
        value: statistics?.totalUsers ?? 0,
        icon: 'users',
        color: 'blue',
        change: 'Tổng',
        trend: 'up',
      },
      {
        label: 'Tài khoản hoạt động',
        value: statistics?.activeAccounts ?? 0,
        icon: 'shield-check',
        color: 'green',
        change: 'Hiện tại',
        trend: 'up',
      },
      {
        label: 'Tài khoản đăng nhập hôm nay',
        value: statistics?.loginAccountToday ?? 0,
        icon: 'log-in',
        color: 'purple',
        change: 'Hôm nay',
        trend: 'up',
      },
      {
        label: 'Tài khoản tạo mới hôm nay',
        value: statistics?.createdAccountToday ?? 0,
        icon: 'user-plus',
        color: 'orange',
        change: 'Hôm nay',
        trend: 'up',
      },
    ];
  }

  private loadProcessingTimeStatistics(granularity: Granularity): void {
    this.selectedGranularity = granularity;
    const granularityString = Granularity[granularity];
    this.store.dispatch(
      AdminHomeActions.getProcessingTimeStatistics({
        payload: {
          granularity: granularityString,
        },
      })
    );
  }

  private buildProcessingTimeChartData(statistics: TimeSeriesResponse[] | null): void {
    this.processingTimeChartData = (statistics ?? []).map((item, index) => {
      const value = Number(item.avgTime ?? 0);
      return {
        label: this.formatTimeUnitLabel(item.timeUnit, index),
        value: value,
        color: '#2563eb',
      };
    });
  }

  private formatTimeUnitLabel(timeUnit: unknown, index: number): string {
    const rawLabel = `${timeUnit ?? ''}`.trim();

    switch (this.selectedGranularity) {
      case Granularity.DAY:
        return this.formatDayLabel(rawLabel, index);
      case Granularity.WEEK:
        return this.formatWeekLabel(rawLabel, index);
      case Granularity.MONTH:
        return this.formatMonthLabel(rawLabel, index);
      case Granularity.YEAR:
        return this.formatYearLabel(rawLabel, index);
      default:
        return rawLabel || `${index + 1}`;
    }
  }

  private formatDayLabel(rawLabel: string, index: number): string {
    const hourValue = Number(rawLabel);
    if (Number.isFinite(hourValue)) {
      return `${hourValue}h`;
    }

    if (/^\d{1,2}:\d{2}$/.test(rawLabel)) {
      return rawLabel;
    }

    const parsedDate = new Date(rawLabel);
    if (!Number.isNaN(parsedDate.getTime())) {
      return `${parsedDate.getHours()}h`;
    }

    return rawLabel || `${index + 1}h`;
  }

  private formatWeekLabel(rawLabel: string, index: number): string {
    const dayMap: Record<string, string> = {
      '1': 'Thứ 2',
      '2': 'Thứ 3',
      '3': 'Thứ 4',
      '4': 'Thứ 5',
      '5': 'Thứ 6',
      '6': 'Thứ 7',
      '7': 'Chủ nhật',
      '0': 'Chủ nhật',
      MONDAY: 'Thứ 2',
      TUESDAY: 'Thứ 3',
      WEDNESDAY: 'Thứ 4',
      THURSDAY: 'Thứ 5',
      FRIDAY: 'Thứ 6',
      SATURDAY: 'Thứ 7',
      SUNDAY: 'Chủ nhật',
      MON: 'Thứ 2',
      TUE: 'Thứ 3',
      WED: 'Thứ 4',
      THU: 'Thứ 5',
      FRI: 'Thứ 6',
      SAT: 'Thứ 7',
      SUN: 'Chủ nhật',
    };

    const normalized = rawLabel.toUpperCase();
    if (dayMap[normalized]) {
      return dayMap[normalized];
    }

    const dayValue = Number(rawLabel);
    if (Number.isFinite(dayValue)) {
      return dayMap[`${dayValue}`] || `Ngày ${dayValue}`;
    }

    return rawLabel || `Thứ ${index + 2}`;
  }

  private formatMonthLabel(rawLabel: string, index: number): string {
    const weekMatch = rawLabel.match(/(\d+)/);
    if (weekMatch) {
      return `Tuần ${weekMatch[1]}`;
    }

    const weekValue = Number(rawLabel);
    if (Number.isFinite(weekValue)) {
      return `Tuần ${weekValue}`;
    }

    return rawLabel || `Tuần ${index + 1}`;
  }

  private formatYearLabel(rawLabel: string, index: number): string {
    const monthMatch = rawLabel.match(/(\d{1,2})$/);
    if (monthMatch) {
      const month = Number(monthMatch[1]);
      if (month >= 1 && month <= 12) {
        return `Tháng ${month}`;
      }
    }

    const monthValue = Number(rawLabel);
    if (Number.isFinite(monthValue) && monthValue >= 1 && monthValue <= 12) {
      return `Tháng ${monthValue}`;
    }

    return rawLabel || `Tháng ${index + 1}`;
  }
}
