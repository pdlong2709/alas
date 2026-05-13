import { Component, OnInit, inject, OnDestroy, signal, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router, RouterLink } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { map } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';

import { AuthLayoutComponent } from '../../../../layouts/auth-layout/auth-layout.component';
import { Lock, LockKeyhole, LockKeyholeIcon, LUCIDE_ICONS, LucideAngularModule, LucideIconProvider } from 'lucide-angular';
import { AsyncPipe, NgClass } from '@angular/common';
import * as ResetPasswordActions from '../store/reset-password.action';
import * as ResetPasswordSelectors from '../store/reset-password.selector';
import { LocalStorageEnum } from '../../../../shared/enums/local-storage.enum';

@Component({
  selector: 'app-reset-password',
  imports: [
    AuthLayoutComponent,
    ReactiveFormsModule,
    LucideAngularModule,
    AsyncPipe,
    NgClass,
    RouterLink
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
   providers: [
      {
        provide: LUCIDE_ICONS,
        useValue: new LucideIconProvider({
          Lock,
          LockKeyholeIcon
        }),
      },
    ],
})
export class ResetPasswordComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  title$: Observable<string> = this.store.select(
    ResetPasswordSelectors.selectSuccessMessage
  ).pipe(
    map(successMessage => successMessage ? 'Đặt lại mật khẩu thành công' : 'Đặt lại mật khẩu')
  ) as Observable<string>;

  subtitle$ = this.store.select(
    ResetPasswordSelectors.selectSuccessMessage
  ).pipe(
    map((successMessage) => {
      if (successMessage) {
        return 'Mật khẩu của bạn đã được cập nhật';
      }
      return 'Nhập mật khẩu mới để bảo vệ tài khoản của bạn';
    })
  ) as Observable<string | undefined>;

  isLoading$: Observable<boolean> = this.store.select(
    ResetPasswordSelectors.selectIsLoading
  );

  errorMessage$: Observable<string | null> = this.store.select(
    ResetPasswordSelectors.selectErrorMessage
  );

  private destroy$ = new Subject<void>();

  resetPasswordForm!: FormGroup;
  formErrors: Record<string, string> = {};
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  email: string = '';

  ngOnInit(): void {
    this.restoreEmailFromSession();
    this.initForm();
    this.listenToLoadingState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private restoreEmailFromSession(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const pendingData = sessionStorage.getItem(
      LocalStorageEnum.PENDING_FORGOT_PASSWORD_DATA
    );

    if (pendingData) {
      try {
        const data = JSON.parse(pendingData);
        this.email = data.email;
      } catch (error) {
        console.error('Error parsing pending forgot password data', error);
        this.router.navigate(['/forgot-password']);
      }
    } else {
      // No email found, redirect back to forgot-password
      this.router.navigate(['/forgot-password']);
    }
  }

  private initForm(): void {
    this.resetPasswordForm = this.fb.group({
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

  setShowPassword(): void {
    this.showPassword.update(value => !value);
  }

  setShowConfirmPassword(): void {
    this.showConfirmPassword.update(value => !value);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.resetPasswordForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  private validateForm(): Record<string, string> {
    const errors: Record<string, string> = {};

    const passwordControl = this.resetPasswordForm.get('password');
    if (passwordControl?.invalid) {
      if (passwordControl?.hasError('required')) {
        errors['password'] = 'Mật khẩu mới là bắt buộc';
      } else if (passwordControl?.hasError('minlength')) {
        errors['password'] = 'Mật khẩu phải có ít nhất 6 ký tự';
      }
    }

    const confirmPasswordControl = this.resetPasswordForm.get('confirmPassword');
    if (confirmPasswordControl?.invalid) {
      errors['confirmPassword'] = 'Xác nhận mật khẩu là bắt buộc';
    }

    if (this.resetPasswordForm.hasError('passwordMismatch')) {
      errors['confirmPassword'] = 'Mật khẩu không khớp';
    }

    return errors;
  }

  onSubmit(): void {
    this.formErrors = {};

    if (this.resetPasswordForm.invalid) {
      this.formErrors = this.validateForm();
      return;
    }

    if (this.resetPasswordForm.valid) {
      const { password, confirmPassword } = this.resetPasswordForm.value;

      this.store.dispatch(
        ResetPasswordActions.resetPassword({
          payload: {
            email: this.email,
            password,
            rePassword: confirmPassword
          }
        })
      );

      // Clear session storage after successful submission
      if (isPlatformBrowser(this.platformId)) {
        sessionStorage.removeItem(LocalStorageEnum.PENDING_FORGOT_PASSWORD_DATA);
        sessionStorage.removeItem(LocalStorageEnum.VERIFY_FORGOT_PASSWORD_SUCCESS);
      }
    }
  }

  onGoBack(): void {
    this.router.navigate(['/forgot-password']);
  }
}
