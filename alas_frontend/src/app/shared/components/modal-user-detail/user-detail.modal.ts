import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { AuthProvider } from '@shared/enums/auth-provider.enum';
import { UserRole } from '@shared/enums/user-role.enum';
import { UserStatus } from '@shared/enums/user-status.enum';
import { ExpertDetailResponse, UserDetailResponse } from '@features/models/user.model';
import { LUCIDE_ICONS, LucideAngularModule, LucideIconProvider, X, Mail, Phone, UserRound, ShieldCheck, BadgeInfo, CalendarDays, Briefcase, GraduationCap, MapPin, Building2, FileText } from 'lucide-angular';

interface UserDetailModalData {
  user: UserDetailResponse;
  expertDetail?: ExpertDetailResponse | null;
}

@Component({
  selector: 'app-modal-user-detail',
  standalone: true,
  imports: [CommonModule, MatDialogModule, LucideAngularModule],
  templateUrl: './user-detail.modal.html',
  styleUrl: './user-detail.modal.scss',
  providers: [
      {
        provide: LUCIDE_ICONS,
        useValue: new LucideIconProvider({
          X,
          Mail,
          Phone,
          UserRound,
          ShieldCheck,
          BadgeInfo,
          CalendarDays,
          Briefcase,
          GraduationCap,
          MapPin,
          Building2,
          FileText,
        }),
      },
    ],
})
export class UserDetailModalComponent {
  readonly user: UserDetailResponse;
  readonly expertDetail: ExpertDetailResponse | null;

  constructor(
    public dialogRef: MatDialogRef<UserDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserDetailModalData,
  ) {
    this.user = data.user;
    this.expertDetail = data.expertDetail ?? null;
  }

  get isExpert(): boolean {
    return this.user.role === UserRole.EXPERT;
  }

  getRoleLabel(role: UserRole): string {
    const map: Record<string, string> = {
      [UserRole.USER]: 'Người dùng',
      [UserRole.EXPERT]: 'Chuyên gia',
      [UserRole.ADMIN]: 'Quản trị viên',
    };
    return map[role] || role;
  }

  getStatusLabel(status: UserStatus | null): string {
    if (!status) return 'Không rõ';
    return status === UserStatus.ACTIVE ? 'Hoạt động' : 'Bị khoá';
  }

  getStatusClass(status: UserStatus | null): string {
    if (!status) return 'bg-gray-100 text-gray-600 border-gray-200';
    return status === UserStatus.ACTIVE
      ? 'bg-green-50 text-green-700 border-green-200'
      : 'bg-red-50 text-red-700 border-red-200';
  }

  getProviderLabel(provider: AuthProvider | null): string {
    if (!provider) return 'N/A';
    return provider === AuthProvider.GOOGLE ? 'Google' : 'Tài khản & mật khẩu';
  }

  close(): void {
    this.dialogRef.close();
  }

}
