import { Component, inject, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Router, RouterLink } from '@angular/router';
import { map, Subject, takeUntil } from 'rxjs';

import * as ForgotPasswordSelectors from '../store/forgot-password.selector';
import * as ForgotPasswordActions from '../store/forgot-password.action';

import { LocalStorageEnum } from '../../../../shared/enums/local-storage.enum';
import { VerifyOtpComponent } from '../../../../shared/components/verify-otp/verify-otp.component';
import { LucideAngularModule } from 'lucide-angular';
import { AsyncPipe, NgClass, isPlatformBrowser } from '@angular/common';
import { AuthLayoutComponent } from '../../../../layouts/auth-layout/auth-layout.component';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  imports: [
    AuthLayoutComponent,
    VerifyOtpComponent,
    LucideAngularModule,
    NgClass,
    ReactiveFormsModule,
    AsyncPipe,
  ],
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  subtitle = "Bắt đầu hành trình pháp lý thông minh của bạn";

  private destroy$ = new Subject<void>();

  // ================= SELECTORS =================
  isLoading$ = this.store.select(
    ForgotPasswordSelectors.selectIsLoading
  );
  errorMessage$ = this.store.select(
    ForgotPasswordSelectors.selectErrorMessage
  );
  isOtpVerifySection$ = this.store.select(
    ForgotPasswordSelectors.selectIsOtpVerifySection
  );
  verifyOtpState$ = this.store.select(
    ForgotPasswordSelectors.selectVerifyOtpState
  );

  title = this.isOtpVerifySection$.pipe(
    map(isOtp => isOtp ? "Xác minh OTP" : "Quên mật khẩu")
  )
  // ================= FORM =================
  forgotPasswordForm!: FormGroup;
  formErrors: Record<string, string> = {};

  ngOnInit(): void {
    this.initForm();
    this.restoreFlowFromSession();
    // this.listenVerifySuccess();
    this.isLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isLoading => {
        if (isLoading) {
          this.forgotPasswordForm.disable();
        } else {
          this.forgotPasswordForm.enable();
        }
      });

  }

  // ================= INIT =================

  private initForm() {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  private restoreFlowFromSession() {
    if (!isPlatformBrowser(this.platformId)) return;

    const pendingData = sessionStorage.getItem(
      LocalStorageEnum.PENDING_FORGOT_PASSWORD_DATA
    );

    if (pendingData) {
      const parsed = JSON.parse(pendingData);
      this.forgotPasswordForm.patchValue({
        email: parsed.email
      });

      this.store.dispatch(
        ForgotPasswordActions.setOtpVerifySection({
          isOtpVerifySection: true,
        })
      );
    }

    const verifySuccess = sessionStorage.getItem(
      LocalStorageEnum.VERIFY_FORGOT_PASSWORD_SUCCESS
    );

    if (verifySuccess === 'true') {
      this.store.dispatch(
        ForgotPasswordActions.setVerifyOtpState({
          verifyOtpState: true,
        })
      );
    }
  }


  // ================= SUBMIT EMAIL =================

  onSubmitEmail() {
    this.formErrors = {};

    if (this.forgotPasswordForm.invalid) {
      this.setFormErrors();
      return;
    }

    const payload = {
      email: this.forgotPasswordForm.value.email,
    };

    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem(
        LocalStorageEnum.PENDING_FORGOT_PASSWORD_DATA,
        JSON.stringify(payload)
      );
    }

    this.store.dispatch(
      ForgotPasswordActions.requestForgotPasswordOtp({
        payload,
      })
    );
  }

  // ================= OTP =================

  onOtpSubmit(otp: string) {
    this.store.dispatch(
      ForgotPasswordActions.verifyForgotPasswordOtp({
        payload: {
          otp,
          email: this.forgotPasswordForm.value.email,
        },
      })
    );
  }

  onResendOtp() {
    this.store.dispatch(
      ForgotPasswordActions.resendForgotPasswordOtp({
        payload: {
          email: this.forgotPasswordForm.value.email,
        },
      })
    );
  }

  onGoBack() {

    sessionStorage.removeItem(
      LocalStorageEnum.VERIFY_FORGOT_PASSWORD_SUCCESS
    );
    sessionStorage.removeItem(LocalStorageEnum.VERIFY_SUCCESS);
    localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
    this.store.dispatch(
      ForgotPasswordActions.cancelForgotPasswordFlow()
    );
  }

  // ================= LISTEN VERIFY SUCCESS =================

  // private listenVerifySuccess() {
  //   this.verifyOtpState$
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((success) => {
  //       if (success) {

  //         this.router.navigate(['/reset-password']).then(() => {

  //           // Reset flag sau khi navigate xong
  //           this.store.dispatch(
  //             ForgotPasswordActions.setVerifyOtpState({
  //               verifyOtpState: false
  //             })
  //           );

  //         });

  //       }
  //     });
  // }


  // ================= FORM ERRORS =================

  private setFormErrors() {
    const emailCtrl =
      this.forgotPasswordForm.get('email');

    if (!emailCtrl?.errors) return;

    if (emailCtrl.errors['required']) {
      this.formErrors['email'] =
        'Email không được để trống';
    }

    if (emailCtrl.errors['email']) {
      this.formErrors['email'] = 'Email không hợp lệ';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toLogin() {
    sessionStorage.removeItem(
      LocalStorageEnum.PENDING_FORGOT_PASSWORD_DATA
    );
    sessionStorage.removeItem(LocalStorageEnum.VERIFY_SUCCESS);
    sessionStorage.removeItem(LocalStorageEnum.VERIFY_FORGOT_PASSWORD_SUCCESS);
    localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
    this.store.dispatch(ForgotPasswordActions.cancelForgotPasswordFlow());
    this.router.navigate(['/login']);
  }
}
