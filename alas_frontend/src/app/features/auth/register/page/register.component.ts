import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { toSignal } from "@angular/core/rxjs-interop";
import { AuthLayoutComponent } from '../../../../layouts/auth-layout/auth-layout.component';
import { LucideAngularModule } from 'lucide-angular';
import { FormBuilder, FormGroup, FormsModule, Validators, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe, NgClass } from '@angular/common';
import { Router, RouterLink } from "@angular/router";
import { Store } from '@ngrx/store';
import { RegisterRequest } from '../../../models/register.model';
import * as RegisterActions from '../store/register.action';
import * as AuthActions from '../../login/store/auth.action';
import * as RegisterSelectors from '../store/register.selector';
import { VerifyOtpComponent } from '../../../../shared/components/verify-otp/verify-otp.component';
import { map } from 'rxjs';
import { LocalStorageEnum } from '../../../../shared/enums/local-storage.enum';
import { SocialAuthService, GoogleSigninButtonModule, GoogleSigninButtonDirective } from '@abacritt/angularx-social-login';

@Component({
  selector: 'app-register',
  imports: [
    AuthLayoutComponent,
    VerifyOtpComponent,
    LucideAngularModule,
    NgClass,
    ReactiveFormsModule,
    RouterLink,
    AsyncPipe,
    GoogleSigninButtonDirective
],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
  // DI - Dependency Injection
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private socialAuthService = inject(SocialAuthService);


  isLoading$ = this.store.select(RegisterSelectors.selectIsLoading);
  errorMessage$ = this.store.select(RegisterSelectors.selectErrorMessage);
  isOtpVerifySection$ = this.store.select(RegisterSelectors.selectIsOtpVerifySection);
  verifyOtpState$ = this.store.select(RegisterSelectors.selectVerifyOtpState);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  title = this.isOtpVerifySection$.pipe(
    map(isOtp => isOtp ? "Xác minh OTP" : "Đăng ký tài khoản")
  )
  subtitle = "Bắt đầu hành trình pháp lý thông minh của bạn";
  backLink = "/login";

  //errors forms
  formErrors: { [key: string]: string } = {};

  // form group
  registerForm: FormGroup = this.fb.group({
    email: ['', Validators.required],
    password: ['', Validators.required],
    confirmPassword: ['', Validators.required],
    fullName: ['', Validators.required],
    agreeToTerms: [false, Validators.requiredTrue]
  });

  ngOnInit(): void {
    this.socialAuthService.authState.subscribe((user) => {
      if (user && user.idToken) {
        // layas token gg -> Bắn Action cho NgRx xử lý tiếp (gọi API Backend)
        this.store.dispatch(AuthActions.loginGoogle({ idToken: user.idToken }));
      }
    });

    const pendinData = sessionStorage.getItem(LocalStorageEnum.PENDING_REGISTRATION_DATA);
    if (pendinData) {
      this.store.dispatch(RegisterActions.setOtpVerifySection({ isOtpVerifySection: true }));
    }

    const verifySuccess = sessionStorage.getItem(LocalStorageEnum.VERIFY_SUCCESS);
    if (verifySuccess && verifySuccess === 'true') {
      this.store.dispatch(RegisterActions.setVerifyOtpState({ verifyOtpState: true }));
    }
  }

  // -- Password Strength Indicator Logic signals --
  passwordVal = toSignal(this.registerForm.get('password')!.valueChanges, { initialValue: '' }); // sử dụng signal để theo dõi độ mạnh mật khẩu

  strengthScore = computed(() => {
    const pwd = this.passwordVal() || '';
    let score = 0;
    if (pwd.length >= 6) score++;
    // if (/[A-Z]/.test(password)) score++;
    // if (/[0-9]/.test(password)) score++;
    // if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  })

  strengthText = computed(() => {
    const texts = [
      'Rất yếu',
      // 'Yếu',
      // 'Trung bình',
      // 'Mạnh',
      'Rất mạnh'
    ];

    return texts[this.strengthScore()];
  })

  strengthColor = computed(() => {
    const colors = [
      'bg-red-500',
      // 'bg-orange-500',
      // 'bg-yellow-500',
      // 'bg-green-500',
      'bg-emerald-500'
    ];
    return colors[this.strengthScore()] || 'bg-gray-200';
  })

  strengthPercent = computed(() => {
    return (this.strengthScore() + 1) * 50;
  })

  setShowPassword() {
    this.showPassword.update(value => !value);
  }

  setShowConfirmPassword() {
    this.showConfirmPassword.update(value => !value);
  }

  onSubmit() {
    this.formErrors = this.validateForm();
    if (Object.keys(this.formErrors).length > 0) {
      return;
    }

    const payload: RegisterRequest = {
      email: this.registerForm.get('email')?.value,
      password: this.registerForm.get('password')?.value,
      rePassword: this.registerForm.get('confirmPassword')?.value,
      fullName: this.registerForm.get('fullName')?.value
    }

    this.store.dispatch(RegisterActions.register({ payload: payload }));
  }

  onOtpSubmit(otp: string) {
    const pendinData = sessionStorage.getItem(LocalStorageEnum.PENDING_REGISTRATION_DATA);
    if (pendinData) {
      const { email, fullName, password } = JSON.parse(pendinData);
      this.store.dispatch(RegisterActions.verifyOtp({
        payload: {
          email: email,
          fullName: fullName,
          password: password,
          otp: otp
        }
      }));
    }
  }

  onResendOtp() {
    this.store.dispatch(RegisterActions.resendOtp({
      payload: JSON.parse(sessionStorage.getItem(LocalStorageEnum.PENDING_REGISTRATION_DATA)!)
    }))
  }

  onGoBack() {
    this.store.dispatch(RegisterActions.cancelRegistration());
    sessionStorage.removeItem(LocalStorageEnum.PENDING_REGISTRATION_DATA);
    localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
  }

  toLogin() {
    sessionStorage.removeItem(LocalStorageEnum.VERIFY_SUCCESS);
    sessionStorage.removeItem(LocalStorageEnum.PENDING_REGISTRATION_DATA);
    localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
    this.store.dispatch(RegisterActions.cancelRegistration());
    this.router.navigate(['/login']);
  }

  validateForm() {
    const errors: { [key: string]: string } = {};
    if (this.registerForm.get('email')?.invalid) {
      errors['email'] = 'Email là bắt buộc';
    }

    if (this.registerForm.get('password')?.invalid) {
      errors['password'] = 'Mật khẩu là bắt buộc';
    } else if (this.registerForm.get('password')?.value.length < 6) {
      errors['password'] = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    if (this.registerForm.get('confirmPassword')?.invalid) {
      errors['confirmPassword'] = 'Xác nhận mật khẩu là bắt buộc';
    } else if (this.registerForm.get('confirmPassword')?.value !== this.registerForm.get('password')?.value) {
      errors['confirmPassword'] = 'Mật khẩu xác nhận không khớp';
    }

    if (this.registerForm.get('fullName')?.invalid) {
      errors['fullName'] = 'Họ và tên là bắt buộc';
    }

    if (this.registerForm.get('agreeToTerms')?.invalid) {
      errors['agreeToTerms'] = 'Bạn phải đồng ý với Điều khoản và Chính sách bảo mật';
    }

    return errors;
  }

}
