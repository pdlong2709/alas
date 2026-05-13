import { Component, inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { AuthLayoutComponent } from '../../../../layouts/auth-layout/auth-layout.component';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe, isPlatformBrowser, NgClass } from '@angular/common';
import { Store } from '@ngrx/store';
import * as AuthActions from '../store/auth.action';
import * as AuthSelectors from '../store/auth.selector';
import { Observable } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { ActivatedRoute, RouterLink } from "@angular/router";
import { SocialAuthService, GoogleSigninButtonModule, GoogleSigninButtonDirective } from '@abacritt/angularx-social-login';
import { LocalStorageEnum } from '../../../../shared/enums/local-storage.enum';

@Component({
  selector: 'app-login',
  imports: [AuthLayoutComponent,
    ReactiveFormsModule,
    NgClass,
    AsyncPipe,
    LucideAngularModule, RouterLink, GoogleSigninButtonDirective,
    FormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  title = 'Đăng nhập vào ALAS';
  subtitle = 'Chào mừng trở lại! Vui lòng đăng nhập để tiếp tục.';
  loginForm: FormGroup;
  isLoading$: Observable<boolean>;
  errorMessage$: Observable<string | null>;
  rememberMe: boolean = false;
  formErrors: { [key: string]: string } = {};
  showPassword = signal(false);
  platformId = inject(PLATFORM_ID);
  private isLogoutFlow = false;

  constructor(
    // DI - Dependency Injection
    private store: Store,
    private fb: FormBuilder,
    private socialAuthService: SocialAuthService,
    private route: ActivatedRoute
  ) {
    // khởi tạo form
    this.loginForm = this.fb.group({
      email: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.isLoading$ = this.store.select(AuthSelectors.selectIsLoading);
    this.errorMessage$ = this.store.select(AuthSelectors.selectErrorMessage);
  }

  ngOnInit(): void {
    this.isLogoutFlow = this.route.snapshot.queryParamMap.get('logout') === 'true';
    if (this.isLogoutFlow) {
      this.socialAuthService.signOut(true).catch(() => {
        // Ignore error if there is no active Google session
      });
    }

    this.socialAuthService.authState.subscribe((user) => {
      if (this.isLogoutFlow) {
        return;
      }
      if (user && user.idToken) {
        console.log('Google User:', user);

        // layas token gg -> Bắn Action cho NgRx xử lý tiếp (gọi API Backend)
        this.store.dispatch(AuthActions.loginGoogle({ idToken: user.idToken }));
      }
    });

    // Kiểm tra nếu có thông tin đăng nhập đã lưu trước đó
    if (this.platformId && isPlatformBrowser(this.platformId)) {
      const rememberedUser = localStorage.getItem(LocalStorageEnum.REMEMBER_USER);
      if (rememberedUser) {
        const user = JSON.parse(rememberedUser);
        this.loginForm.patchValue({
          email: user.email,
          password: user.password
        });
        this.rememberMe = true;
      } else {
        this.rememberMe = false;
      }
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    // Logic: Có lỗi VÀ (đã chạm vào HOẶC đã nhập dữ liệu)
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    this.formErrors = this.validateForm();

    if (Object.keys(this.formErrors).length > 0) {
      return;
    }

    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;
      this.store.dispatch(AuthActions.login({ email, password, rememberMe: this.rememberMe }));
    }
  }

  onSocialLogin(providerId: string): void {

  }

  setShowPassword() {
    this.showPassword.update(value => !value);
  }

  validateForm(): any {
    const errors: { [key: string]: string } = {};
    if (this.loginForm.get('email')?.invalid) {
      errors['email'] = 'Email là bắt buộc';
    }

    if (this.loginForm.get('password')?.invalid) {
      errors['password'] = 'Mật khẩu là bắt buộc';
    } else if (this.loginForm.get('password')?.value.length < 6) {
      errors['password'] = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    return errors;
  }

}