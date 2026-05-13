import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Shield,
  FileText,
  Save,
  ArrowLeft,
  Sparkles,
  Home,
} from 'lucide-angular';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { PolicyService } from '@features/admin/services/policy.service';
import { TermOfServiceService } from '@features/admin/services/term-of-service.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { finalize, Subject, take, takeUntil } from 'rxjs';
import { CreatePrivacyPolicyRequest, CreateTermOfServiceRequest } from '@features/models/privacy-policy.model';
import { Store } from '@ngrx/store';
import * as CreatePolicyActions from '../store/create-policy.action';
import {selectCreatePolicyLoading} from "../store/create-policy.selector";
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';

type CreatePolicyType = 'PRIVACY_POLICY' | 'TERM_OF_SERVICE';

@Component({
  selector: 'app-create-policy',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    EditorModule,
  ],
  templateUrl: './create-policy.component.html',
  styleUrl: './create-policy.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Shield,
        FileText,
        Save,
        ArrowLeft,
        Sparkles,
        Home,
      }),
    },
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
  ],
})
export class CreatePolicyComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private store = inject(Store);
  private destroy$ = new Subject<void>();

  policyType: CreatePolicyType = 'PRIVACY_POLICY';
  isLoading: boolean = false;

  formErrors: Record<string, string> = {};

  createPolicyForm = this.fb.group({
    title: ['', [Validators.required]],
    version: ['', [Validators.required]],
    content: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.store.select(selectCreatePolicyLoading).pipe(
      takeUntil(this.destroy$)
    ).subscribe((loading) => {
      this.isLoading = loading;
      if(loading) {
        this.createPolicyForm.get('title')?.disable();
        this.createPolicyForm.get('version')?.disable();
        this.createPolicyForm.get('content')?.disable();
      } else {
        this.createPolicyForm.get('title')?.enable();
        this.createPolicyForm.get('version')?.enable();
        this.createPolicyForm.get('content')?.enable();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get pageTitle(): string {
    return this.policyType === 'PRIVACY_POLICY'
      ? 'Tạo Chính Sách Bảo Mật'
      : 'Tạo Điều Khoản Sử Dụng';
  }

  get pageSubtitle(): string {
    return this.policyType === 'PRIVACY_POLICY'
      ? 'Khởi tạo bản nháp chính sách bảo mật mới cho hệ thống.'
      : 'Khởi tạo bản nháp điều khoản sử dụng mới cho hệ thống.';
  }

  setPolicyType(type: CreatePolicyType): void {
    if (this.policyType === type) return;
    this.policyType = type;
    this.clearErrors();
  }

  clearForm(): void {
    this.createPolicyForm.reset({
      title: '',
      version: '',
      content: '',
    });
    this.clearErrors();
  }

  goBack(): void {
    this.router.navigate(['/admin/policy-management']);
  }

  goToHome(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  createPolicy(): void {
    this.validateForm();
    if (Object.keys(this.formErrors).length > 0 || this.isLoading) {
      return;
    }

    if (this.policyType === 'PRIVACY_POLICY') {
      const payload: CreatePrivacyPolicyRequest = {
        title: this.getFormValue('title'),
        version: this.getFormValue('version'),
        content: this.getFormValue('content'),
      };

      this.store.dispatch(CreatePolicyActions.createPrivacyPolicy({ payload }));
    } else {
      const payload: CreateTermOfServiceRequest = {
        title: this.getFormValue('title'),
        version: this.getFormValue('version'),
        content: this.getFormValue('content'),
      };
      
      this.store.dispatch(CreatePolicyActions.createTermOfService({ payload }));
    }

  }

  private getFormValue(controlName: 'title' | 'version' | 'content'): string {
    return (this.createPolicyForm.get(controlName)?.value ?? '').trim();
  }

  private validateForm(): void {
    this.clearErrors();

    const title = this.getFormValue('title');
    const version = this.getFormValue('version');
    const content = this.getFormValue('content');

    if (!title) {
      this.formErrors['title'] = 'Tiêu đề là bắt buộc';
    }

    if (!version) {
      this.formErrors['version'] = 'Phiên bản là bắt buộc';
    }

    if (!content) {
      this.formErrors['content'] = 'Nội dung là bắt buộc';
    }
  }

  private clearErrors(): void {
    this.formErrors = {};
  }

}
