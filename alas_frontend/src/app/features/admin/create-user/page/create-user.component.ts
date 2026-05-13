import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  UserPlus,
  Shield,
  ShieldCheck,
  Mail,
  UserRound,
  Phone,
  Sparkles,
  CircleAlert,
  Lock,
  Home,
  ArrowLeft,
} from 'lucide-angular';
import { Store } from '@ngrx/store';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserAccountCreateRequest } from '@features/models/user.model';
import * as CreateUserActions from '@features/admin/create-user/store/create-user.action';
import { UserRole } from '@shared/enums/user-role.enum';
import { selectCreateAccountLoading, selectCreatedAccount } from '../store/create-user.selector';
import { filter, Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ReactiveFormsModule
  ],
  templateUrl: './create-user.component.html',
  styleUrl: './create-user.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        UserPlus,
        Shield,
        ShieldCheck,
        Mail,
        UserRound,
        Phone,
        Sparkles,
        CircleAlert,
        Lock,
        Home,
        ArrowLeft
      }),
    },
  ],
})
export class CreateUserComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();
  private router = inject(Router);

  createAccountForm = this.fb.group({
    email: ['', [Validators.required]],
    fullName: ['', [Validators.required]],
    phoneNumber: [''],
    accountType: ['ADMIN', [Validators.required]],
  })

  formErrors: Record<string, string> = {}

  ngOnInit(): void {
    this.store.select(selectCreateAccountLoading).pipe(
      takeUntil(this.destroy$)
    ).subscribe((isLoading) => {
      if (isLoading) {
        // có thể hiện loading ở đây nếu muốn
      } else {
        this.clearError();
      }
    });

    this.store.select(selectCreatedAccount).pipe(
      filter((account) => account !== null),
      takeUntil(this.destroy$)
    ).subscribe((createdAccount) => {
      if (createdAccount) {
        this.clearFilter();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  clearFilter(): void {
    this.createAccountForm.reset({
      email: '',
      fullName: '',
      phoneNumber: '',
      accountType: 'ADMIN'
    })
    this.clearError();
  }

  createAccount(): void {
    this.validateForm();

    if (this.formErrors && Object.keys(this.formErrors).length > 0) {
      return;
    }

    this.clearError();

    const payload: UserAccountCreateRequest = {
      email: this.getFormValue('email'),
      fullName: this.getFormValue('fullName'),
      phone: this.getFormValue('phoneNumber'),
      accountType: this.getFormValue('accountType') as UserRole,
    }

    this.store.dispatch(CreateUserActions.createAccount({ payload }));
  }

  getFormValue(controlName: string): any {
    const value = this.createAccountForm.get(controlName)?.value;
    return value && value.trim() !== '' ? value : null;
  }

  validateForm() {
    this.clearError();

    if (this.createAccountForm.get('email')?.invalid) {
      this.formErrors['email'] = 'Email là bắt buộc';
    } else if (this.getFormValue('email') === null) {
      this.formErrors['email'] = 'Email không được để trống';
    }

    if (this.createAccountForm.get('fullName')?.invalid) {
      this.formErrors['fullName'] = 'Họ tên là bắt buộc';
    } else if (this.getFormValue('fullName') === null) {
      this.formErrors['fullName'] = 'Họ tên không được để trống';
    }

    const phoneRegex = /^\d{10,11}$/;
    if (!phoneRegex.test(this.getFormValue('phoneNumber'))) {
      this.formErrors['phoneNumber'] = 'Số điện thoại không hợp lệ';
    }
  }

  clearError() {
    this.formErrors = {};
  }

  goBack(): void {
    this.router.navigate(['/admin/user-management']);
  }

  goToHome(): void {
    this.router.navigate(['/admin/dashboard']);
  }
}
