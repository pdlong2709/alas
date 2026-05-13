import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { MatDialog } from '@angular/material/dialog';
import { debounceTime, Observable, Subject, filter, take, takeUntil } from 'rxjs';

import {
  SkeletonPageHeaderComponent,
  SkeletonStatCardsComponent,
  SkeletonFilterBarComponent,
  SkeletonTableComponent,
} from '@shared/components/skeleton';
import {
  selectUserMgmtLoading,
  selectUserMgmtError,
  selectUsers,
  selectUserPageInfo,
  selectUserStatistics,
  selectExpertDetail,
} from '../store/user-management.selector';
import * as UserMgmtActions from '../store/user-management.action';
import { ExpertDetailResponse, UserDetailResponse, UserStatisticResponse } from '@features/models/user.model';
import { UserRole } from '@shared/enums/user-role.enum';
import { UserStatus } from '@shared/enums/user-status.enum';
import { AuthProvider } from '@shared/enums/auth-provider.enum';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Users,
  Search,
  Edit2,
  Trash2,
  Eye,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Shield,
  ShieldCheck,
  Database,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Calendar,
  MoreVertical,
  Home,
  Plus,
} from 'lucide-angular';
import { PageInfo } from '@shared/models/api-response.model';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { TableColumn, TableComponent } from '@shared/components/table/table.component';
import { ConfirmationModalComponent, ConfirmModalConfig } from '@shared/components/confirmation-modal/confirmation-modal.component';
import { UserDetailModalComponent } from '@shared/components/modal-user-detail/user-detail.modal';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ReactiveFormsModule,
    LucideAngularModule,
    SkeletonPageHeaderComponent,
    SkeletonStatCardsComponent,
    SkeletonFilterBarComponent,
    SkeletonTableComponent,
    CustomDropdownComponent,
    PaginationComponent,
    TableComponent,
    ConfirmationModalComponent,
  ],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Users,
        Search,
        Edit2,
        Trash2,
        Eye,
        Filter,
        Download,
        ChevronLeft,
        ChevronRight,
        AlertCircle,
        CheckCircle,
        XCircle,
        RefreshCw,
        ArrowUpDown,
        ArrowUp,
        ArrowDown,
        X,
        Shield,
        ShieldCheck,
        Database,
        UserCheck,
        UserX,
        Mail,
        Phone,
        Calendar,
        MoreVertical,
        Plus,
        Home
      }),
    },
  ],
})
export class UserManagementComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();
  private dialog = inject(MatDialog);
  private router = inject(Router);

  filterLoading: boolean = false;
  error: string | null = null;
  users: UserDetailResponse[] = [];
  pageInfo: PageInfo | undefined = undefined;
  userStatistics: UserStatisticResponse | null = null;
  readonly defaultUserStatus: string = 'Tất cả trạng thái';
  selectedStatusLabel: string = this.defaultUserStatus;
  accountAction: 'BAN' | 'UNBAN' = 'BAN';

  // Tab
  activeTab: 'USER' | 'EXPERT' | 'ADMIN' = 'USER';

  // Search & Filter
  searchTerm = '';
  selectedRole = '';
  sortField = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';
  filterUserForm = this.fb.group({
    searchTerm: [''],
    role: [UserRole.USER],
    status: [''],
  })

  // Pagination
  currentPage = 1;
  pageSize = 10;

  // Dropdown states
  activeActionMenu: number | null = null;

  // Modal states
  showBanUnBanUser = false;
  userForAction: UserDetailResponse | null = null;

  // Table columns
  tableColumns: TableColumn[] = [
    { name: 'Người dùng', field: 'user', type: 'custom', class: '' },
    { name: 'Email', field: 'email', type: 'text', class: '' },
    { name: 'Số điện thoại', field: 'phone', type: 'text', class: '' },
    { name: 'Vai trò', field: 'role', type: 'custom', class: '' },
    { name: 'Trạng thái', field: 'status', type: 'custom', class: '' },
    { name: 'Ngày tạo', field: 'createdAt', type: 'date', format: 'dd/MM/yyyy', class: '' },
    { name: 'Lý do khóa', field: 'banReason', type: 'text', class: '' },
    { name: 'Lý do mở khóa', field: 'unbanReason', type: 'text', class: '' },
    { name: 'Thao tác', field: 'actions', type: 'custom', class: '' },
  ]

  roles = [
    { value: '', label: 'Tất cả vai trò' },
    { value: UserRole.USER, label: 'Người dùng' },
    { value: UserRole.EXPERT, label: 'Chuyên gia' },
    { value: UserRole.ADMIN, label: 'Quản trị viên' },
  ];

  userStatuses: { label: string; value: string }[] = [
    { value: '', label: this.defaultUserStatus },
    { value: UserStatus.ACTIVE, label: 'Hoạt động' },
    { value: UserStatus.INACTIVE, label: 'Bị khoá' },
  ];

  constructor(private store: Store) { }

  ngOnInit(): void {
    this.store.select(selectUserMgmtLoading).pipe(
      takeUntil(this.destroy$)
    ).subscribe(loading => {
      this.filterLoading = loading
    });

    this.store.select(selectUserMgmtError).pipe(
      takeUntil(this.destroy$)
    ).subscribe(error => {
      this.error = error
    });

    this.store.select(selectUsers).pipe(
      takeUntil(this.destroy$)
    ).subscribe(users => {
      this.users = users
    });

    this.store.select(selectUserPageInfo).pipe(
      takeUntil(this.destroy$)
    ).subscribe(info => {
      this.pageInfo = info
    });

    this.store.select(selectUserStatistics).pipe(
      takeUntil(this.destroy$)
    ).subscribe(statistics => {
      this.userStatistics = statistics
    });

    this.filterUserForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(200)
    ).subscribe(() => {
      this.currentPage = 1;
      this.filterUsers();
    })

    // Dispatch action
    this.filterUsers();

    this.store.dispatch(UserMgmtActions.getUserStatistics());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= (this.pageInfo?.totalPages ?? 1); i++) {
      pages.push(i);
    }
    return pages;
  }

  get banUnBanModalConfig(): ConfirmModalConfig {
    const unBanAction = this.accountAction === "UNBAN";
    return {
      type: unBanAction ? 'success' : 'danger',
      icon: unBanAction ? 'shield-check' : 'shield-alert',
      title: `${unBanAction ? 'Mở khoá' : 'Khoá'} tài khoản`,
      message: `Bạn có chắc chắn muốn ${unBanAction ? 'mở khoá' : 'khoá'} tài khoản này không?`,
      confirmText: unBanAction ? 'Mở khoá' : 'Khoá',
      requireReason: true,
      reasonLabel: 'Lý do',
      reasonPlaceholder: 'Nhập lý do để lưu vào nhật ký (bắt buộc)',
    }
  }

  filterUsers(): void {
    const payload = {
      email: null,
      fullName: this.getFormValue('searchTerm'),
      userRole: this.getFormValue('role') ? this.getFormValue('role') as UserRole : UserRole.USER,
      phone: null,
      status: this.getFormValue('status') ? (this.getFormValue('status') as UserStatus) : null,
      barAssociationNumber: null,
      specialization: null,
      page: this.currentPage - 1,
      size: this.pageSize
    }

    this.store.dispatch(UserMgmtActions.filterUsers({ payload }));
  }

  getFormValue(controlName: string): string | null {
    const value = this.filterUserForm.get(controlName)?.value;
    return value && value.trim() !== '' ? value : null;
  }

  clearSearch(): void {
    this.filterUserForm.patchValue({ searchTerm: '' });
  }

  onRoleFilter(role: string): void {
    this.selectedRole = role;
    this.currentPage = 1;
  }

  onStatusFilter(status: { label: string; value: string }): void {
    this.selectedStatusLabel = status.label ?? this.defaultUserStatus;
    this.currentPage = 1;
    this.filterUserForm.patchValue({ status: status.value });
  }

  clearFilters(): void {
    this.filterUserForm.reset({
      searchTerm: '',
      role: this.activeTab as UserRole,
      status: '',
    })
    this.selectedStatusLabel = this.defaultUserStatus;
    this.currentPage = 1;
  }

  setActiveTab(tab: 'USER' | 'EXPERT' | 'ADMIN'): void {
    this.activeTab = tab;
    this.currentPage = 1;
    this.filterUserForm.reset({
      searchTerm: '',
      role: tab as UserRole,
      status: '',
    })
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= (this.pageInfo?.totalPages ?? 1)) {
      this.currentPage = page;
    }
    this.filterUsers();
  }

  toggleActionMenu(userId: number): void {
    this.activeActionMenu = this.activeActionMenu === userId ? null : userId;
  }

  closeActionMenu(): void {
    this.activeActionMenu = null;
  }

  getRoleLabel(role: UserRole | string | null): string {
    if (!role) return 'Không rõ';

    const normalizedRole = String(role).toUpperCase();
    const map: Record<string, string> = {
      [UserRole.USER]: 'Người dùng',
      [UserRole.EXPERT]: 'Chuyên gia',
      [UserRole.ADMIN]: 'Quản trị viên',
    };
    return map[normalizedRole] || String(role);
  }

  getRoleClass(role: UserRole): string {
    const map: Record<string, string> = {
      [UserRole.USER]: 'bg-blue-50 text-blue-700 border-blue-200',
      [UserRole.EXPERT]: 'bg-amber-50 text-amber-700 border-amber-200',
      [UserRole.ADMIN]: 'bg-purple-50 text-purple-700 border-purple-200',
    };
    return map[role] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getRoleDotClass(role: UserRole): string {
    const map: Record<string, string> = {
      [UserRole.USER]: 'bg-blue-500',
      [UserRole.EXPERT]: 'bg-amber-500',
      [UserRole.ADMIN]: 'bg-purple-500',
    };
    return map[role] || 'bg-gray-500';
  }

  getStatusLabel(status: UserStatus | null): string {
    if (!status) return 'Không rõ';
    const map: Record<string, string> = {
      [UserStatus.ACTIVE]: 'Hoạt động',
      [UserStatus.INACTIVE]: 'Bị khoá',
    };
    return map[status] || status;
  }

  getStatusClass(status: UserStatus | null): string {
    if (!status) return 'bg-gray-50 text-gray-700 border-gray-200';
    const map: Record<string, string> = {
      [UserStatus.ACTIVE]: 'bg-green-50 text-green-700 border-green-200',
      [UserStatus.INACTIVE]: 'bg-red-50 text-red-700 border-red-200',
    };
    return map[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getStatusDotClass(status: UserStatus | null): string {
    if (!status) return 'bg-gray-500';
    const map: Record<string, string> = {
      [UserStatus.ACTIVE]: 'bg-green-500',
      [UserStatus.INACTIVE]: 'bg-red-500',
    };
    return map[status] || 'bg-gray-500';
  }

  getProviderLabel(provider: AuthProvider | null): string {
    if (!provider) return 'N/A';
    const map: Record<string, string> = {
      [AuthProvider.LOCAL]: 'Email',
      [AuthProvider.GOOGLE]: 'Google',
    };
    return map[provider] || provider;
  }

  getUserStatistic(stat: keyof (UserStatisticResponse)): number {
    return this.userStatistics ? this.userStatistics[stat] : 0;
  }

  getInitials(name: string | null): string {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }

  viewUser(user: UserDetailResponse): void {
    if (user.role == UserRole.EXPERT) {
      this.store.dispatch(UserMgmtActions.getExpertDetail({ userId: user.id }));

      this.store.select(selectExpertDetail).pipe(
        filter(expertDetail => expertDetail !== null && expertDetail.userId === user.id),
        take(1)
      ).subscribe(expertDetail => {
        this.openUserDetailModal(user, expertDetail);
      })
      return;
    }

    this.openUserDetailModal(user, null);
    return;
  }

  private openUserDetailModal(user: UserDetailResponse, expertDetail: ExpertDetailResponse | null): void {
    console.log('Opening user detail modal for user:', expertDetail);
    this.dialog.open(UserDetailModalComponent, {
      data: { user, expertDetail },
      panelClass: 'user-detail-modal',
      width: '920px',
      maxWidth: '95vw',
      maxHeight: 'calc(100vh - 3rem)',
      autoFocus: false,
    });
  }

  refreshUsers(): void {
    this.filterUsers();
  }

  goToHome(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  createAccount(): void {
    this.router.navigate(['/admin/create-account']);
  }

  // === Handle Ban/UnBan User ===

  banUserRequest(user: UserDetailResponse): void {
    this.showBanUnBanUser = true;
    this.userForAction = user;
    this.accountAction = 'BAN';
  }

  unBanUserRequest(user: UserDetailResponse): void {
    this.showBanUnBanUser = true;
    this.userForAction = user;
    this.accountAction = 'UNBAN';
  }

  confirmBanUnBanAction(reason: string | void): void {
    if (!this.userForAction) this.closeHandleBanUnBanModal();;

    const payload = {
      userId: this.userForAction!.id,
      reason: reason || "",
    };
    if (this.accountAction == 'BAN') {

      this.store.dispatch(UserMgmtActions.banUser({ payload: payload }));
    } else {

      this.store.dispatch(UserMgmtActions.unbanUser({ payload: payload }));
    }
    this.closeHandleBanUnBanModal();
  }

  closeHandleBanUnBanModal(): void {
    this.showBanUnBanUser = false;
    this.userForAction = null;
  }
}
