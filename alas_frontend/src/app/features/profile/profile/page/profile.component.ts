import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';

import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import {
  SkeletonFilterBarComponent,
  SkeletonListItemsComponent,
} from '@shared/components/skeleton';
import { UserProfile } from '@shared/models/user-profile.model';
import { Notification } from '@features/models/notification.model';

import {
  selectAuthUser,
  selectIsInitialized,
} from '@features/auth/login/store/auth.selector';
import {
  selectError,
  selectExpertDetail,
  selectIsLoading,
  selectNotificationsLoading,
  selectRecentNotifications,
  selectUserDetail,
} from '@features/profile/profile/store/profile.selector';
import * as ProfileActions from '@features/profile/profile/store/profile.action';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  // Import tất cả icon đang dùng
  User,
  UserCheck,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  Briefcase,
  GraduationCap,
  Shield,
  Edit3,
  Save,
  X,
  Camera,
  Award,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Bell,
  BellOff,
  FilePlus,
  Send,
  Bot,
  MessageSquare,
  ThumbsUp,
  XCircle,
  ArrowRight,
} from 'lucide-angular';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import {
  ExpertDetailResponse,
  UserDetailResponse,
} from '@features/models/user.model';
import { DatePipe } from '@shared/pipes/date.pipe';
import { toUserRole, toUserStatus } from '@shared/utils/toEnumString.util';
import { Actions, ofType } from '@ngrx/effects';
import { UserRole } from '@shared/enums/user-role.enum';
import { UserStatus } from '@shared/enums/user-status.enum';
import { AuthProvider } from '@shared/enums/auth-provider.enum';
import { ToastService } from '@shared/components/toast/toast.service';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    DatePipe,
    SkeletonFilterBarComponent,
    SkeletonListItemsComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        User,
        UserCheck,
        Mail,
        Phone,
        MapPin,
        Calendar,
        Building,
        Briefcase,
        GraduationCap,
        Shield,
        Edit3,
        Save,
        X,
        Camera,
        Award,
        FileText,
        Clock,
        CheckCircle,
        AlertCircle,
        Bell,
        BellOff,
        FilePlus,
        Send,
        Bot,
        MessageSquare,
        ThumbsUp,
        XCircle,
        ArrowRight,
      }),
    },
  ],
})
export class ProfileComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private actions$ = inject(Actions);
  private toastService = inject(ToastService);
  private router = inject(Router);

  private subscriptions: Subscription[] = [];
  private expertDetailSubscription?: Subscription;

  // Mock data - sẽ được thay thế bằng data từ store/service
  userProfile: UserDetailResponse | null = null;
  expertProfile: ExpertDetailResponse | null = null;
  recentNotifications: Notification[] = [];
  notificationsLoading$ = this.store.select(selectNotificationsLoading);

  loading$ = this.store.select(selectIsLoading);
  error$ = this.store.select(selectError);

  isEditMode: boolean = false;
  profileForm!: FormGroup;
  selectedFile: File | null = null;
  previewAvatarUrl: string | null = null;
  isInitialized: boolean = false;
  formError: { [key: string]: string } = {};
  isUpdatedProfile: boolean = false;

  count = 0;

  ngOnInit(): void {
    this.subscriptions.push(
      // Auth initialized
      this.store.select(selectIsInitialized).subscribe((initialized) => {
        this.isInitialized = initialized;
      }),

      // Auth user 
      this.store.select(selectAuthUser).subscribe((user) => {
        const userChanged = this.userProfile?.id !== user?.id;
        this.userProfile = user;
        this.initForm();

        if (userChanged) {
          this.checkIfExpert();

          // Load recent notifications when user changes
          if (user?.id) {
            console.log(
              'Dispatching loadRecentNotifications for user:',
              user.id,
            ); // Debug
            this.store.dispatch(
              ProfileActions.loadRecentNotifications({
                payload: { userId: user.id },
              }),
            );
          }
        }
      }),

      // Recent notifications
      this.store
        .select(selectRecentNotifications)
        .subscribe((notifications) => {
          console.log('Recent notifications from store:', notifications); // Debug
          this.recentNotifications = notifications || [];
        }),

      // Form changes
      this.profileForm.valueChanges
        .pipe(debounceTime(100), distinctUntilChanged())
        .subscribe(() => {
          this.isUpdatedProfile = true;
        }),

      // Action success
      this.actions$
        .pipe(
          ofType(
            ProfileActions.updateUserDetailSuccess,
            ProfileActions.updateExpertDetailSuccess,
          ),
        )
        .subscribe(() => {
          this.isEditMode = false;
          this.isUpdatedProfile = false;
          this.toastService.success('Cập nhật thông tin thành công!');
        }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    if (this.expertDetailSubscription) {
      this.expertDetailSubscription.unsubscribe();
    }
  }

  initForm(): void {
    if (this.profileForm) {
      this.profileForm.patchValue({
        // common user fields can update
        fullName: this.userProfile?.fullName || '',
        email: this.userProfile?.email || '',
        phone: this.userProfile?.phone || '',
        dob: this.userProfile?.dob || '',
        // expert fields
        profession: this.expertProfile?.profession || '',
        specialization: this.expertProfile?.specialization || '',
        bio: this.expertProfile?.bio || '',
        barAssociationNumber: this.expertProfile?.barAssociationNumber || '',
        licenseIssuedDate: this.expertProfile?.licenseIssuedDate || '',
        workplace: this.expertProfile?.workplace || '',
        address: this.expertProfile?.address || '',
      });
    } else {
      this.profileForm = this.fb.group({
        fullName: [
          this.userProfile?.fullName || '',
          [Validators.required, this.noWhitespaceValidator],
        ],
        email: [{ value: this.userProfile?.email || '', disabled: true }],
        phone: [
          this.userProfile?.phone || '',
          [Validators.pattern(/^[0-9]{10}$/)],
        ],
        dob: [{ value: this.userProfile?.dob || '', disabled: false }],
        // Expert fields
        profession: [''],
        specialization: [''],
        bio: ['', Validators.maxLength(500)],
        barAssociationNumber: [''],
        licenseIssuedDate: [''],
        workplace: [''],
        address: [''],
      });
    }
  }

  noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    if (control.value && control.value.trim() === '') {
      return { whitespace: true };
    }
    return null;
  }

  checkIfExpert(): void {
    // Unsubscribe expert detail cũ trước khi subscribe mới
    if (this.expertDetailSubscription) {
      this.expertDetailSubscription.unsubscribe();
    }

    if (this.userProfile?.role === 'EXPERT') {
      this.store.dispatch(ProfileActions.getExpertDetail());

      // Track subscription riêng
      this.expertDetailSubscription = this.store
        .select(selectExpertDetail)
        .subscribe((expertDetail) => {
          if (expertDetail) {
            this.expertProfile = expertDetail;
            this.profileForm.patchValue(
              {
                profession: expertDetail.profession,
                specialization: expertDetail.specialization,
                bio: expertDetail.bio,
                barAssociationNumber: expertDetail.barAssociationNumber,
                licenseIssuedDate: expertDetail.licenseIssuedDate,
                workplace: expertDetail.workplace,
                address: expertDetail.address,
              },
              { emitEvent: false },
            ); // ← QUAN TRỌNG: emitEvent: false
          }
        });

      this.subscriptions.push(this.expertDetailSubscription);
    }
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    if (!this.isEditMode) {
      // Cancel edit - reset form và avatar preview
      this.profileForm.reset();
      this.initForm();
      this.selectedFile = null;
      this.previewAvatarUrl = null;
      this.isUpdatedProfile = false;
      this.formError = {};
    }
  }

  saveProfile(): void {
    // Kiểm tra nếu không có thay đổi
    if (!this.isUpdatedProfile) {
      this.toastService.info('Không có thay đổi nào để lưu');
      return;
    }

    // Validate form
    const error = this.validateForm();
    if (Object.keys(error).length > 0) {
      this.formError = error;
      this.toastService.warning('Vui lòng kiểm tra lại thông tin');
      this.formError = error;
      return;
    }

    this.formError = {};

    // Dispatch actions
    if (!this.isExpert()) {
      const userDetailPayload = {
        id: this.userProfile?.id || 0,
        email: this.userProfile?.email || null,
        phone: this.profileForm.value.phone,
        fullName: this.profileForm.value.fullName,
        dob: this.profileForm.value.dob,
        role: toUserRole(this.userProfile?.role || null),
        status: toUserStatus(this.userProfile?.status || null),
        createdAt: this.userProfile?.createdAt || null,
      };

      this.store.dispatch(
        ProfileActions.updateUserDetail({
          payload: userDetailPayload,
          avatar: this.selectedFile || undefined,
        }),
      );
    } else {
      // Update user detail if changed
      if (this.isUserProfileUpdated()) {
        const userDetailPayload = {
          id: this.userProfile?.id || 0,
          email: this.userProfile?.email || null,
          phone: this.profileForm.value.phone,
          fullName: this.profileForm.value.fullName,
          dob: this.profileForm.value.dob,
          role: toUserRole(this.userProfile?.role || null),
          status: toUserStatus(this.userProfile?.status || null),
          createdAt: this.userProfile?.createdAt || null,
        };

        this.store.dispatch(
          ProfileActions.updateUserDetail({
            payload: userDetailPayload,
            avatar: this.selectedFile || undefined,
          }),
        );
      }

      // Update expert detail if changed
      if (this.isExpertProfileUpdated()) {
        this.store.dispatch(
          ProfileActions.updateExpertDetail({
            payload: {
              id: this.expertProfile?.id || 0,
              userId: this.userProfile?.id || 0,
              profession: this.profileForm.value.profession,
              specialization: this.profileForm.value.specialization,
              bio: this.profileForm.value.bio,
              barAssociationNumber: this.profileForm.value.barAssociationNumber,
              licenseIssuedDate: this.profileForm.value.licenseIssuedDate,
              workplace: this.profileForm.value.workplace,
              address: this.profileForm.value.address,
              status: this.expertProfile?.status || null,
            },
          }),
        );
      }
    }
    this.isEditMode = false;
    return;
  }

  // saveProfileOld(): void {
  //   // Kiểm tra nếu không có thay đổi nào thì không cần gọi API
  //   if (!this.isUpdatedProfile) return;

  //   const error = this.validateForm();

  //   // Nếu không có lỗi, dispatch action để cập nhật thông tin người dùng
  //   if (Object.keys(error).length == 0) {
  //     console.log('Saving profile:', this.profileForm.value);

  //     // Nếu không phải chuyên gia, chỉ update user detail
  //     if (!this.isExpert()) {
  //       const userDetailPayload = {
  //         id: this.userProfile?.id || 0,
  //         email: this.userProfile?.email || null,
  //         phone: this.profileForm.value.phone,
  //         fullName: this.profileForm.value.fullName,
  //         dob: this.profileForm.value.dob,
  //         role: toUserRole(this.userProfile?.role || null),
  //         status: toUserStatus(this.userProfile?.status || null),
  //         createdAt: this.userProfile?.createdAt || null,
  //       };
  //       this.store.dispatch(ProfileActions.updateUserDetail({
  //         payload: userDetailPayload,
  //         avatar: this.selectedFile || undefined // Chỉ gửi file nếu có thay đổi
  //       }));
  //     } else {
  //       // Nếu là chuyên gia, cần update cả user detail và expert detail, nhưng chỉ update những phần đã thay đổi để tránh gọi API thừa
  //       if (this.isUserProfileUpdated()) {
  //         const userDetailPayload = {
  //           id: this.userProfile?.id || 0,
  //           email: this.userProfile?.email || null,
  //           phone: this.profileForm.value.phone,
  //           fullName: this.profileForm.value.fullName,
  //           dob: this.profileForm.value.dob,
  //           role: toUserRole(this.userProfile?.role || null),
  //           status: toUserStatus(this.userProfile?.status || null),
  //           createdAt: this.userProfile?.createdAt || null,
  //         };
  //         console.log("previewavatar", this.previewAvatarUrl);
  //         console.log("selectedFile", this.selectedFile);
  //         this.store.dispatch(ProfileActions.updateUserDetail({
  //           payload: userDetailPayload,
  //           avatar: this.selectedFile || undefined // Chỉ gửi file nếu có thay đổi
  //         }));
  //       }
  //       if (this.isExpertProfileUpdated()) {
  //         this.store.dispatch(ProfileActions.updateExpertDetail({
  //           payload: {
  //             id: this.expertProfile?.id || 0,
  //             userId: this.userProfile?.id || 0,
  //             profession: this.profileForm.value.profession,
  //             specialization: this.profileForm.value.specialization,
  //             bio: this.profileForm.value.bio,
  //             barAssociationNumber: this.profileForm.value.barAssociationNumber,
  //             licenseIssuedDate: this.profileForm.value.licenseIssuedDate,
  //             workplace: this.profileForm.value.workplace,
  //             address: this.profileForm.value.address,
  //             status: this.expertProfile?.status || null,
  //           }
  //         }));
  //       }
  //     }
  //     this.isEditMode = false;
  //     return;
  //   }

  //   console.log('Form errors:', error);
  //   this.formError = error;
  // }

  onAvatarClick(): void {
    // Expand avatar to full screen (optional feature)
    if (this.userProfile?.avatar) {
      window.open(this.userProfile.avatar, '_blank');
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      // Validate file type
      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
      ];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.error('Chỉ chấp nhận file ảnh (JPG, PNG, GIF)');
        return;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE_BYTES) {
        this.toastService.error(
          `File quá lớn. Vui lòng chọn file dưới ${MAX_FILE_SIZE_MB}MB`,
        );
        return;
      }

      this.selectedFile = file;
      this.isUpdatedProfile = true;

      // Preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.previewAvatarUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      // this.toastService.success('✅ Đã chọn ảnh mới');
    }
  }

  cancelAvatarChange(): void {
    this.selectedFile = null;
    this.previewAvatarUrl = null;
    this.isUpdatedProfile =
      this.isUserProfileUpdated() || this.isExpertProfileUpdated();
  }

  getStatusBadgeClass(): string {
    switch (this.userProfile?.status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800';
      // case 'SUSPENDED':
      //   return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(): string {
    switch (this.userProfile?.status) {
      case 'ACTIVE':
        return 'Đang hoạt động';
      case 'INACTIVE':
        return 'Không hoạt động';
      // case 'SUSPENDED':
      //   return 'Bị khóa';
      default:
        return 'Không xác định';
    }
  }

  getRoleBadgeClass(): string {
    return this.userProfile?.role === 'EXPERT'
      ? 'bg-blue-100 text-blue-800'
      : this.userProfile?.role === 'ADMIN'
        ? 'bg-red-100 text-red-800'
        : 'bg-purple-100 text-purple-800';
  }

  getRoleText(): string {
    return this.userProfile?.role === 'EXPERT' ? 'Chuyên gia'
      : this.userProfile?.role === 'ADMIN' ? 'Quản trị viên'
        : 'Người dùng';
  }

  isExpert(): boolean {
    return this.userProfile?.role === 'EXPERT';
  }

  isAdmin(): boolean {
    return this.userProfile?.role === 'ADMIN';
  }

  validateForm(): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    // Full name
    const fullName = this.profileForm.get('fullName');
    if (fullName?.invalid) {
      if (fullName.errors?.['required']) {
        errors['fullName'] = 'Họ và tên là bắt buộc';
      }
      if (fullName.errors?.['whitespace']) {
        errors['fullName'] = 'Họ và tên không được để trống';
      }
    }

    // Phone
    const phone = this.profileForm.get('phone');
    if (phone?.invalid && phone?.value) {
      if (phone.errors?.['pattern']) {
        errors['phone'] = 'Số điện thoại phải có 10 chữ số';
      }
    }

    // Bio length
    const bio = this.profileForm.get('bio');
    if (bio?.invalid) {
      if (bio.errors?.['maxlength']) {
        errors['bio'] = 'Giới thiệu không được quá 500 ký tự';
      }
    }

    return errors;
  }

  isExpertProfileUpdated(): boolean {
    if (!this.expertProfile) return false;

    return (
      this.profileForm.value.profession !== this.expertProfile.profession ||
      this.profileForm.value.specialization !==
      this.expertProfile.specialization ||
      this.profileForm.value.bio !== this.expertProfile.bio ||
      this.profileForm.value.barAssociationNumber !==
      this.expertProfile.barAssociationNumber ||
      this.profileForm.value.licenseIssuedDate !==
      this.expertProfile.licenseIssuedDate ||
      this.profileForm.value.workplace !== this.expertProfile.workplace ||
      this.profileForm.value.address !== this.expertProfile.address
    );
  }

  isUserProfileUpdated(): boolean {
    if (!this.userProfile) return false;

    return (
      this.profileForm.value.fullName !== this.userProfile.fullName ||
      this.profileForm.value.phone !== this.userProfile.phone ||
      this.profileForm.value.dob !== this.userProfile.dob ||
      this.selectedFile !== null
    ); // Nếu có file mới được chọn thì cũng coi như đã cập nhật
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

  getNotificationBgClass(type: string): string {
    const classes: Record<string, string> = {
      SCENARIO_CREATED: 'bg-blue-100',
      SCENARIO_SUBMITTED: 'bg-amber-100',
      SCENARIO_AI_COMPLETED: 'bg-purple-100',
      AI_ANSWER_READY: 'bg-emerald-100',
      AI_ANSWER_FEEDBACK_RECEIVED: 'bg-teal-100',
      SCENARIO_VALIDATED: 'bg-green-100',
      SCENARIO_REJECTED: 'bg-red-100',
    };
    return classes[type] || 'bg-gray-100';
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

  viewNotification(notification: Notification): void {
    if (notification.redirectUrl) {
      this.router.navigateByUrl(notification.redirectUrl);
    }
  }

  viewAllNotifications(): void {
    this.router.navigate(['/notifications']);
  }
}
