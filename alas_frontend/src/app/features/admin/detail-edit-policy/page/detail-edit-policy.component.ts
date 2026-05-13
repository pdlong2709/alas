import { CommonModule, NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  ArrowLeft,
  Save,
  Edit3,
  FileText,
  Shield,
  Clock3,
  User,
  Copy,
} from 'lucide-angular';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import { PolicyStatus } from '@shared/enums/policy.enum';
import { EditPrivacyPolicyRequest, EditTermOfServiceRequest, PrivacyPolicy, TermOfServiceResponse } from '@features/models/privacy-policy.model';
import { Store } from '@ngrx/store';
import * as DetailEditPolicyActions from '../store/detail-edit-policy.action';
import { selectEditError, selectPrivacyPolicyDetail, selectTermOfServiceDetail, selectEditLoading } from '../store/detail-edit-policy.selector';
import { ToastService } from '@shared/components/toast/toast.service';

type PolicyType = 'PRIVACY_POLICY' | 'TERM_OF_SERVICE';
type PageMode = 'view' | 'edit';

interface AdminPolicyDetail {
  id: number;
  title: string;
  content: string;
  version: string;
  effectiveFrom: string;
  expiredTo: string | null;
  createdBy: string;
  updatedBy: string;
  status: PolicyStatus;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-detail-edit-policy',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    EditorModule,
    ReactiveFormsModule,
    NgClass,
  ],
  templateUrl: './detail-edit-policy.component.html',
  styleUrl: './detail-edit-policy.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        ArrowLeft,
        Save,
        Edit3,
        FileText,
        Shield,
        Clock3,
        User,
        Copy
      }),
    },
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
  ],
})
export class DetailEditPolicyComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private destroy$ = new Subject<void>();
  private toastService = inject(ToastService);

  policyType: PolicyType = 'PRIVACY_POLICY';
  mode: PageMode = 'view';
  policyId: number | null = null;

  saveLoading = false;
  lastSavedAt: string | null = null;
  validationErrors: Record<string, string> = {};

  policy: PrivacyPolicy | TermOfServiceResponse | null = null;
  defaultPolicy: PrivacyPolicy | TermOfServiceResponse | null = null;
  privacyPolicy: PrivacyPolicy | null = null;
  termOfService: TermOfServiceResponse | null = null;
  originalFormValue: any = null;

  editPolicyForm = this.fb.group({
    title: [{ value: '', disabled: true }, [Validators.required, this.noWhitespaceValidator]],
    version: [{ value: '', disabled: true }, [Validators.required, this.noWhitespaceValidator]],
    content: [{ value: '', disabled: true }, [Validators.required, this.noWhitespaceValidator]],
  });

  readonly editorInit = {
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'lists link table wordcount autoresize',
    toolbar:
      'undo redo | bold italic underline strikethrough | bullist numlist | link table | removeformat',
    menubar: false,
    branding: false,
    elementpath: false,
    min_height: 320,
    autoresize_bottom_margin: 16,
    placeholder:
      'Nhập nội dung chính sách chi tiết, rõ ràng và nhất quán với phiên bản hiện tại...',
    content_style: 'body { font-family: Inter, sans-serif; font-size: 14px; }',
  };

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const typeParam = (params.get('policyType') || '').toLowerCase();
      this.policyType = typeParam === 'term-of-service' ? 'TERM_OF_SERVICE' : 'PRIVACY_POLICY';

      const idParam = params.get('id');
      this.policyId = idParam ? Number(idParam) : null;

      if (this.policyType === 'PRIVACY_POLICY') {
        this.store.dispatch(DetailEditPolicyActions.getPrivacyPolicyDetail({ privacyPolicyId: this.policyId || 0 }));
      } else {
        this.store.dispatch(DetailEditPolicyActions.getTermOfServiceDetail({ termOfServiceId: this.policyId || 0 }));
      }
      this.mode = 'view';
    });

    this.store.select(selectPrivacyPolicyDetail).pipe(
      takeUntil(this.destroy$)
    ).subscribe((privacyPolicy) => {
      this.privacyPolicy = privacyPolicy;
      if (privacyPolicy) {
        this.policy = privacyPolicy;
        this.setupFormForEdit();
      }
    });

    this.store.select(selectTermOfServiceDetail).pipe(
      takeUntil(this.destroy$)
    ).subscribe((termOfService) => {
      this.termOfService = termOfService;
      if (termOfService) {
        this.policy = termOfService;
        this.setupFormForEdit();
      }
    });

    this.store.select(selectEditLoading).pipe(
      takeUntil(this.destroy$)
    ).subscribe((loading) => {
      this.saveLoading = loading;
    });

    this.store.select(selectEditError).pipe(
      takeUntil(this.destroy$)
    ).subscribe((error) => {
      if (error) {
        this.editPolicyForm.reset({
          title: this.policy?.title || '',
          version: this.policy?.version || '',
          content: this.policy?.content || '',
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupFormForEdit(): void {
    if (this.policyType === 'PRIVACY_POLICY') {
      this.editPolicyForm.patchValue({
        title: this.privacyPolicy?.title,
        version: this.privacyPolicy?.version,
        content: this.privacyPolicy?.content,
      });
    } else {
      this.editPolicyForm.patchValue({
        title: this.termOfService?.title,
        version: this.termOfService?.version,
        content: this.termOfService?.content,
      });
    }

    this.originalFormValue = this.editPolicyForm.getRawValue();
  }

  get isReadonly(): boolean {
    return this.mode === 'view';
  }

  get canEdit(): boolean {
    return this.isReadonly && this.policy?.status as PolicyStatus === PolicyStatus.DRAFT;
  }

  get pageTitle(): string {
    return this.policyType === 'PRIVACY_POLICY'
      ? 'Chi tiết Chính Sách Bảo Mật'
      : 'Chi tiết Điều Khoản Sử Dụng';
  }

  get pageSubtitle(): string {
    return this.policyType === 'PRIVACY_POLICY'
      ? 'Theo dõi, cập nhật và quản lý phiên bản chính sách bảo mật.'
      : 'Theo dõi, cập nhật và quản lý phiên bản điều khoản sử dụng.';
  }

  get typeBadgeClass(): string {
    return this.policyType === 'PRIVACY_POLICY'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-cyan-50 text-cyan-700 border-cyan-200';
  }

  getFormValue(controlName: 'title' | 'version' | 'content'): any {
    const value = this.editPolicyForm.get(controlName)?.value;
    return value && value.trim() !== '' ? value : null;
  }

  getStatusLabel(status: PolicyStatus | string): string {
    const map: Record<PolicyStatus, string> = {
      [PolicyStatus.DRAFT]: 'Bản nháp',
      [PolicyStatus.ACTIVE]: 'Đang áp dụng',
      [PolicyStatus.EXPIRED]: 'Hết hạn',
      [PolicyStatus.DELETED]: 'Đã xóa',
    };
    return map[status as PolicyStatus] || 'N/A';
  }

  getStatusClass(status: PolicyStatus | string): string {
    const map: Record<PolicyStatus, string> = {
      [PolicyStatus.DRAFT]: 'bg-blue-50 text-blue-700 border-blue-200',
      [PolicyStatus.ACTIVE]: 'bg-green-50 text-green-700 border-green-200',
      [PolicyStatus.EXPIRED]: 'bg-amber-50 text-amber-700 border-amber-200',
      [PolicyStatus.DELETED]: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return map[status as PolicyStatus] || 'N/A';
  }

  startEdit(): void {
    if (this.policy!.status as PolicyStatus !== PolicyStatus.DRAFT) {
      this.toastService.show('Chỉ có thể chỉnh sửa khi chính sách ở trạng thái bản nháp.', 'error');
      return;
    }
    this.mode = 'edit';
    this.editPolicyForm.enable();
  }

  onCancelEdit(): void {
    this.mode = 'view';
    this.clearErrors();
    this.setupFormForEdit();
    this.editPolicyForm.disable();
  }

  onSaveChanges(): void {
    this.validateForm();
    if (Object.keys(this.validationErrors).length > 0 || this.saveLoading) {
      return;
    }

    const currentFormValue = this.editPolicyForm.getRawValue();
    const isFormUnchanged = JSON.stringify(this.originalFormValue) === JSON.stringify(currentFormValue);
    if (isFormUnchanged) {
      this.toastService.show('Không có thay đổi nào để lưu.', 'info');
      return;
    }

    if (this.policyType === 'PRIVACY_POLICY') {
      const payload: EditPrivacyPolicyRequest = {
        privacyPolicyId: this.policyId ?? null,
        content: this.getFormValue('content'),
        title: this.getFormValue('title'),
        version: this.getFormValue('version'),
      }

      this.store.dispatch(DetailEditPolicyActions.editPrivacyPolicy({ payload }));
    } else {
      const payload: EditTermOfServiceRequest = {
        termOfServiceId: this.policyId ?? null,
        content: this.getFormValue('content'),
        title: this.getFormValue('title'),
        version: this.getFormValue('version'),
      }

      this.store.dispatch(DetailEditPolicyActions.editTermOfService({ payload }));
    }

    this.mode = 'view';
    this.clearErrors();
    this.editPolicyForm.disable();
  }

  goBack(): void {
    this.router.navigate(['/admin/policy-management']);
  }

  formatDate(value: string | null): string {
    if (!value) return 'Không giới hạn';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('vi-VN');
  }

  formatDateTime(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleString('vi-VN');
  }

  private clearErrors(): void {
    this.validationErrors = {};
  }

  private validateForm(): void {
    this.clearErrors();

    const titleControl = this.editPolicyForm.get('title');
    if (titleControl?.invalid) {
      if (titleControl.errors?.['required']) {
        this.validationErrors['title'] = 'Tiêu đề là bắt buộc';
      } else if (titleControl.errors?.['whitespace']) {
        this.validationErrors['title'] = 'Tiêu đề không được chỉ chứa khoảng trắng';
      }

    }

    const versionControl = this.editPolicyForm.get('version');
    if (versionControl?.invalid) {
      if (versionControl.errors?.['required']) {
        this.validationErrors['version'] = 'Phiên bản là bắt buộc';
      } else if (versionControl.errors?.['whitespace']) {
        this.validationErrors['version'] = 'Phiên bản không được chỉ chứa khoảng trắng';
      }
    }

    const contentControl = this.editPolicyForm.get('content');
    if (contentControl?.invalid) {
      if (contentControl.errors?.['required']) {
        this.validationErrors['content'] = 'Nội dung là bắt buộc';
      } else if (contentControl.errors?.['whitespace']) {
        this.validationErrors['content'] = 'Nội dung không được chỉ chứa khoảng trắng';
      }
    }
  }

  noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    if (control.value && control.value.trim() === '') {
      return { whitespace: true };
    }
    return null;
  }

  async copyContent(): Promise<void> {
    const htmlContent = (this.editPolicyForm.getRawValue().content || '').trim();
    if (!htmlContent) {
      this.toastService.show('Không có nội dung để sao chép!', 'error');
      return;
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const plainText = tempDiv.innerText || tempDiv.textContent || '';

    try {
      if (navigator.clipboard && 'write' in navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        const item = new ClipboardItem({
          'text/html': new Blob([htmlContent], { type: 'text/html' }),
          'text/plain': new Blob([plainText], { type: 'text/plain' }),
        });
        await navigator.clipboard.write([item]);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(htmlContent);
      } else {
        this.fallbackCopyText(htmlContent);
      }

      this.toastService.show('Đã sao chép nội dung (giữ nguyên bảng và định dạng HTML)!', 'success');
    } catch {
      try {
        this.fallbackCopyText(htmlContent);
        this.toastService.show('Đã sao chép nội dung!', 'success');
      } catch {
        this.toastService.show('Không thể sao chép nội dung.', 'error');
      }
    }
  }

  private fallbackCopyText(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    textArea.style.pointerEvents = 'none';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    const copied = document.execCommand('copy');
    document.body.removeChild(textArea);

    if (!copied) {
      throw new Error('Fallback copy failed');
    }
  }
}
