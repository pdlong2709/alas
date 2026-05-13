import { Component, OnInit, inject, OnDestroy, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Observable, Subject, takeUntil, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';

import { Eye, EyeOff, Lock, LockKeyholeIcon, LUCIDE_ICONS, LucideAngularModule, LucideIconProvider, X } from 'lucide-angular';
import { AsyncPipe, NgClass, CommonModule } from '@angular/common';
import * as ChangePasswordActions from '../store/change-password.action';
import * as ChangePasswordSelectors from '../store/change-password.selector';
import * as AuthSelectors from '../../login/store/auth.selector';

@Component({
  selector: 'app-change-password',
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    AsyncPipe,
    NgClass,
    CommonModule,
    MatDialogModule,
    MatButtonModule
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Lock,
        LockKeyholeIcon,
        X,
        Eye,
        EyeOff
      }),
    },
  ],
})
export class ChangePasswordComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ChangePasswordComponent>);

  title$: Observable<string> = this.store.select(
    ChangePasswordSelectors.selectSuccessMessage
  ).pipe(
    map(successMessage => successMessage ? 'Thay đổi mật khẩu thành công' : 'Thay đổi mật khẩu')
  );

  subtitle$: Observable<string | null> = this.store.select(
    ChangePasswordSelectors.selectSuccessMessage
  ).pipe(
    map(successMessage => successMessage ? 'Mật khẩu của bạn đã được cập nhật' : 'Nhập mật khẩu mới để bảo vệ tài khoản của bạn')
  );

  isLoading$: Observable<boolean> = this.store.select(
    ChangePasswordSelectors.selectIsLoading
  );

  user$ = this.store.select(AuthSelectors.selectAuthUser);

  private destroy$ = new Subject<void>();

  resetPasswordForm!: FormGroup;
  isSubmitted = false;
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    // Clear any previous error messages
    this.store.dispatch(ChangePasswordActions.resetChangePasswordState());
    this.initForm();
    this.listenToLoadingState();
    this.listenToSuccessState();
    this.listenToErrorState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.resetPasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator.bind(this)
    });
  }

  private passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      return { passwordMismatch: true };
    }

    return null;
  }

  private listenToLoadingState(): void {
    this.isLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isLoading => {
        if (isLoading) {
          this.resetPasswordForm.disable();
        } else {
          this.resetPasswordForm.enable();
        }
      });
  }

  private listenToSuccessState(): void {
    this.store.select(ChangePasswordSelectors.selectSuccessMessage)
      .pipe(takeUntil(this.destroy$))
      .subscribe(successMessage => {
        if (successMessage) {
          // Close dialog immediately after success
          this.dialogRef.close(true);
        }
      });
  }

  private listenToErrorState(): void {
    this.store.select(ChangePasswordSelectors.selectErrorMessage)
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        if (this.isOldPasswordIncorrectError(error)) {
          this.errorMessage.set(null);
          return;
        }

        this.errorMessage.set(error);
      });
  }

  private isOldPasswordIncorrectError(error: string | null): boolean {
    if (!error) {
      return false;
    }

    const normalizedError = error.toLowerCase();
    return normalizedError.includes('mật khẩu hiện tại không đúng')
      || normalizedError.includes('mật khẩu cũ không đúng')
      || normalizedError.includes('old password');
  }

  setShowPassword(): void {
    this.showPassword.update(value => !value);
  }

  setShowConfirmPassword(): void {
    this.showConfirmPassword.update(value => !value);
  }

  closeDialog(): void {
    this.dialogRef.close(false);
  }

  onSubmit(): void {
    this.isSubmitted = true;
    this.errorMessage.set(null);
    this.resetPasswordForm.updateValueAndValidity();

    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    if (this.resetPasswordForm.valid) {
      const { currentPassword, password, confirmPassword } = this.resetPasswordForm.value;

      // Get user ID from the store
      firstValueFrom(this.user$).then(user => {
        if (user && user.id) {
          this.store.dispatch(
            ChangePasswordActions.changePassword({
              payload: {
                id: user.id.toString(),
                oldPassword: currentPassword,
                newPassword: password,
                reNewPassword: confirmPassword
              }
            })
          );
        } else {
          this.errorMessage.set('Không thể lấy thông tin người dùng');
        }
      });
    }
  }
}
