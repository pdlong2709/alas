import { CommonModule, NgClass } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  ArrowLeft,
  Home,
  Save,
  Upload,
  Scale,
  FileText,
  RefreshCcw,
} from 'lucide-angular';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import {
  CourtLevel,
  CreatePrecedentRequest,
} from '@features/models/precedent.model';
import * as CreatePrecedentActions from '../store/create-precedent.action';
import {
  selectCreatedPrecedent,
  selectCreatedPrecedentPublished,
  selectCreatePrecedentError,
  selectCreatePrecedentLoading,
  selectPublishCreatedPrecedentLoading,
} from '../store/create-precedent.selector';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import {
  ConfirmationModalComponent,
  ConfirmModalConfig,
} from '@shared/components/confirmation-modal/confirmation-modal.component';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';

@Component({
  selector: 'app-create-precedent',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    EditorModule,
    CustomDropdownComponent,
    NgClass,
    ConfirmationModalComponent,
  ],
  templateUrl: './create-precedent.component.html',
  styleUrl: './create-precedent.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        ArrowLeft,
        Home,
        Save,
        Upload,
        Scale,
        FileText,
        RefreshCcw,
      }),
    },
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
  ],
})
export class CreatePrecedentComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  readonly courtLevels = [
    { value: CourtLevel.DISTRICT, label: 'Tòa án cấp huyện' },
    { value: CourtLevel.PROVINCIAL, label: 'Tòa án cấp tỉnh' },
    { value: CourtLevel.SUPREME, label: 'Tòa án cấp cao nhất' },
  ];

  isCreating = false;
  isPublishing = false;
  published = false;
  createdPrecedentId: number | null = null;
  readonly defaultCourtLevelLabel = 'Tòa án cấp huyện';
  showPublishConfirmation = false;
  userId: number | null = null;

  formErrors: Record<string, string> = {};

  createPrecedentForm = this.fb.group({
    precedentNumber: ['', [Validators.required]],
    title: ['', [Validators.required]],
    summary: ['', [Validators.required]],
    content: ['', [Validators.required]],
    legalProvisions: ['', [Validators.required]],
    keywords: [''],
    caseReference: ['', [Validators.required]],
    courtLevel: [CourtLevel.DISTRICT as CourtLevel, [Validators.required]],
    approvalDate: ['', [Validators.required]],
    announcementDate: ['', [Validators.required]],
    announcementNumber: ['', [Validators.required]],
    contentPosition: ['', [Validators.required]],
    legalAnalysis: ['', [Validators.required]],
    judgmentContent: ['', [Validators.required]],
  });
  selectedCourtLevel = this.defaultCourtLevelLabel;

  readonly editorInit = {
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'lists link table wordcount autoresize',
    toolbar: `
    undo redo |
    bold italic underline |
    alignleft aligncenter alignright alignjustify |
    bullist numlist |
    link table |
    removeformat
  `,
    menubar: false,
    branding: false,
    min_height: 200,
    autoresize_bottom_margin: 10,
    content_style: 'body { font-family: Inter, sans-serif; font-size: 14px; }',
  };

  publishConfirmationConfig: ConfirmModalConfig = {
    type: 'info',
    icon: 'upload',
    title: 'Xác nhận publish',
    message:
      'Bạn có chắc chắn muốn publish án lệ này không? Sau khi publish, án lệ sẽ được hiển thị công khai và không thể chỉnh sửa nữa.',
    confirmText: 'Xác nhận',
    isLoading: this.isPublishing,
  };

  ngOnInit(): void {
    this.store.dispatch(CreatePrecedentActions.resetCreatePrecedentState());

    this.store
      .select(selectCreatePrecedentLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.isCreating = loading;
      });

    this.store
      .select(selectPublishCreatedPrecedentLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.isPublishing = loading;
      });

    this.store
      .select(selectCreatedPrecedent)
      .pipe(takeUntil(this.destroy$))
      .subscribe((precedent) => {
        this.createdPrecedentId = precedent?.id ?? null;
      });

    this.store
      .select(selectCreatedPrecedentPublished)
      .pipe(takeUntil(this.destroy$))
      .subscribe((published) => {
        this.published = published;
      });

    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.userId = user?.id || null;
      });

    this.store
      .select(selectCreatePrecedentError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        if (error) {
          this.createPrecedentForm.enable();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  createPrecedent(): void {
    this.validateForm();
    if (
      Object.keys(this.formErrors).length > 0 ||
      this.isCreating ||
      this.isPublishing
    ) {
      return;
    }

    this.createPrecedentForm.disable();

    const payload: CreatePrecedentRequest = {
      userId: this.userId,
      precedentNumber: this.getFormValue('precedentNumber'),
      title: this.getFormValue('title'),
      summary: this.getFormValue('summary'),
      content: this.getFormValue('content'),
      legalProvisions: this.getFormValue('legalProvisions'),
      keywords: this.generateKeywords(this.getFormValue('keywords')),
      caseReference: this.getFormValue('caseReference'),
      courtLevel: this.createPrecedentForm.get('courtLevel')
        ?.value as CourtLevel,
      approvalDate: this.getFormValue('approvalDate'),
      announcementDate: this.getFormValue('announcementDate'),
      announcementNumber: this.getFormValue('announcementNumber'),
      contentPosition: this.getFormValue('contentPosition'),
      legalAnalysis: this.getFormValue('legalAnalysis'),
      judgmentContent: this.getFormValue('judgmentContent'),
    };

    this.store.dispatch(CreatePrecedentActions.createPrecedent({ payload }));
  }

  publishCreatedPrecedent(): void {
    this.showPublishConfirmation = true;
  }

  confirmPublish() {
    console.log('Publishing precedent with ID:', this.createdPrecedentId);
    if (
      !this.createdPrecedentId ||
      this.published ||
      this.isPublishing ||
      this.isCreating
    ) {
      return;
    }
    this.store.dispatch(
      CreatePrecedentActions.publishCreatedPrecedent({
        payload: {
          userId: this.userId,
          precedentId: this.createdPrecedentId,
        },
      }),
    );

    this.cancelPublish();
  }

  cancelPublish() {
    this.showPublishConfirmation = false;
    this.createdPrecedentId = null;
    this.createPrecedentForm.enable();
  }

  goBackToManagement(): void {
    this.router.navigate(['/admin/legal-scenario-management']);
  }

  goToHome(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  onCourtLevelChange(courtLevel: { label: string; value: string }): void {
    this.selectedCourtLevel = courtLevel.label ?? null;
    this.createPrecedentForm.patchValue({
      courtLevel: courtLevel.value as CourtLevel,
    });
  }

  private validateForm(): void {
    this.formErrors = {};
    const requiredFields: Array<keyof CreatePrecedentRequest> = [
      'precedentNumber',
      'title',
      'summary',
      'content',
      'legalProvisions',
      'caseReference',
      'approvalDate',
      'announcementDate',
      'announcementNumber',
      'contentPosition',
      'legalAnalysis',
      'judgmentContent',
    ];

    requiredFields.forEach((field) => {
      if (!this.getFormValue(field)) {
        this.formErrors[field] = 'Trường này là bắt buộc';
      }
    });

    if (!this.createPrecedentForm.get('courtLevel')?.value) {
      this.formErrors['courtLevel'] = 'Trường này là bắt buộc';
    }
  }

  private getFormValue(controlName: keyof CreatePrecedentRequest): string {
    return (this.createPrecedentForm.get(controlName as string)?.value ?? '')
      .toString()
      .trim();
  }

  clearForm(): void {
    this.createPrecedentForm.reset();
    this.createPrecedentForm.enable();
    this.createdPrecedentId = null;
    this.published = false;
    this.formErrors = {};
    this.selectedCourtLevel = this.defaultCourtLevelLabel;
  }

  generateKeywords(keyString: string): string {
    if (keyString.trim().length === 0) {
      return '';
    }
    const keyList = keyString
      .split(',')
      .map((key) => key.trim())
      .filter((key) => key.length > 0)
      .map((key) => '"' + key + '"');

    return keyList.join('; ');
  }

  isControlDisable(
    controlName:
      | 'precedentNumber'
      | 'title'
      | 'summary'
      | 'keywords'
      | 'courtLevel'
      | 'content'
      | 'legalProvisions'
      | 'caseReference'
      | 'approvalDate'
      | 'announcementDate'
      | 'announcementNumber'
      | 'contentPosition'
      | 'legalAnalysis'
      | 'judgmentContent',
  ): boolean {
    return this.createPrecedentForm.get(controlName)?.disabled ?? false;
  }

  maxDateInput(input: 'announcementDate' | 'approvalDate'): string {
    if (input === 'approvalDate') {
      return this.getFormValue('announcementDate')
        ? this.getFormValue('announcementDate')
        : new Date().toISOString().split('T')[0];
    } else {
      return new Date().toISOString().split('T')[0];
    }
  }

  minDateInput(input: 'announcementDate' | 'approvalDate'): string {
    if (input === 'announcementDate') {
      return this.getFormValue('approvalDate')
        ? this.getFormValue('approvalDate')
        : '1900-01-01';
    } else {
      return '1900-01-01';
    }
  }
}
