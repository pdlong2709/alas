import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, finalize, take, takeUntil } from 'rxjs';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  ArrowLeft,
  Save,
  Edit3,
  Scale,
  FileText,
} from 'lucide-angular';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import { ToastService } from '@shared/components/toast/toast.service';
import { CourtLevel, EditPrecedentRequest, PrecedentResponse } from '@features/models/precedent.model';
import { PrecedentService } from '@features/admin/services/precedent.service';
import * as DetailEditPrecedentActions from '../store/detail-edit-precedent.action';
import { selectEditError, selectIsEditLoading, selectPrecedent } from '../store/detail-edit-precedent.selector';
import { Store } from '@ngrx/store';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';

@Component({
  selector: 'app-detail-edit-precedent',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    EditorModule,
    CustomDropdownComponent
  ],
  templateUrl: './detail-edit-precedent.component.html',
  styleUrl: './detail-edit-precedent.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        ArrowLeft,
        Save,
        Edit3,
        Scale,
        FileText,
      }),
    },
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
  ],
})
export class DetailEditPrecedentComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private destroy$ = new Subject<void>();

  readonly defaultCourtLevelLabel = 'Tòa án cấp huyện';
  readonly courtLevels = [
    { value: CourtLevel.DISTRICT, label: 'Tòa án cấp huyện' },
    { value: CourtLevel.PROVINCIAL, label: 'Tòa án cấp tỉnh' },
    { value: CourtLevel.SUPREME, label: 'Tòa án cấp cao nhất' },
  ];

  precedentId: number | null = null;
  precedent: PrecedentResponse | null = null;
  selectedCourtLevel = this.defaultCourtLevelLabel;
  loading = false;
  saving = false;
  mode: 'view' | 'edit' = 'view';
  formErrors: Record<string, string> = {};
  userId: number | null = null;
  editError: string | null = null;

  readonly editorInit = {
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'lists link table wordcount autoresize',
    toolbar: 'undo redo | bold italic underline | bullist numlist | link table | removeformat',
    menubar: false,
    branding: false,
    min_height: 220,
    autoresize_bottom_margin: 10,
    content_style: 'body { font-family: Inter, sans-serif; font-size: 14px; }',
  };

  precedentForm = this.fb.group({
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

  ngOnInit(): void {
    this.precedentForm.disable();
    this.route.paramMap.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      this.precedentId = Number(params.get('id'));
      console.log('Precedent ID from route:', this.precedentId);
      if (this.precedentId) {
        this.store.dispatch(DetailEditPrecedentActions.getPrecedentDetail({ precedentId: this.precedentId }));
      }
    });

    this.store.select(selectPrecedent).pipe(
      takeUntil(this.destroy$)
    ).subscribe((precedent) => {
      this.precedent = precedent;
      this.patchFormFromData();
    });

    this.store.select(selectEditError).pipe(
      takeUntil(this.destroy$)
    ).subscribe((error) => {
      this.editError = error;
      if (error) {
        this.precedentForm.enable();
        this.mode = 'edit';
      } else {
        this.precedentForm.disable();
        this.mode = 'view';
      }
    });

    this.store.select(selectIsEditLoading).pipe(
      takeUntil(this.destroy$)
    ).subscribe((isEditLoading) => {
      this.saving = isEditLoading;
      if (isEditLoading) {
        this.precedentForm.disable();
      } else {
        this.editError ? this.mode = 'edit'  : this.mode = 'view';
      }
    });

    this.store.select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.userId = user?.id || null;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get isReadonly(): boolean {
    return this.mode === 'view';
  }

  startEdit(): void {
    this.mode = 'edit';
    this.precedentForm.enable();
  }

  cancelEdit(): void {
    this.mode = 'view';
    this.formErrors = {};
    this.patchFormFromData();
    this.precedentForm.disable();
  }

  saveChanges(): void {
    this.validateForm();
    if (Object.keys(this.formErrors).length > 0 || !this.precedentId) {
      return;
    }

    const payload: EditPrecedentRequest = {
      userId: this.userId,
      id: this.precedentId,
      precedentNumber: this.getFormValue('precedentNumber'),
      title: this.getFormValue('title'),
      summary: this.getFormValue('summary'),
      content: this.getFormValue('content'),
      legalProvisions: this.getFormValue('legalProvisions'),
      keywords: this.getFormValue('keywords'),
      caseReference: this.getFormValue('caseReference'),
      courtLevel: this.precedentForm.get('courtLevel')?.value as CourtLevel,
      approvalDate: this.getFormValue('approvalDate'),
      announcementDate: this.getFormValue('announcementDate'),
      announcementNumber: this.getFormValue('announcementNumber'),
      contentPosition: this.getFormValue('contentPosition'),
      legalAnalysis: this.getFormValue('legalAnalysis'),
      judgmentContent: this.getFormValue('judgmentContent'),
    };

    this.store.dispatch(DetailEditPrecedentActions.editPrecedent({ payload }));
  }

  goBack(): void {
    this.router.navigate(['/admin/legal-scenario-management']);
  }

  onCourtLevelChange(event: { label: string; value: string }): void {
    this.precedentForm.patchValue({ courtLevel: event.value as CourtLevel });
    this.selectedCourtLevel = event.label;
  }

  isControlDisable(controlName: string): boolean {
    return this.precedentForm.get(controlName)?.disabled ?? false;
  }

  private patchFormFromData(): void {
    if (!this.precedent) return;
    this.precedentForm.patchValue({
      precedentNumber: this.precedent.precedentNumber || '',
      title: this.precedent.title || '',
      summary: this.precedent.summary || '',
      content: this.precedent.content || '',
      legalProvisions: this.precedent.legalProvisions || '',
      keywords: this.precedent.keywords || '',
      caseReference: this.precedent.caseReference || '',
      courtLevel: this.precedent.courtLevel || CourtLevel.DISTRICT,
      approvalDate: this.precedent.approvalDate || '',
      announcementDate: this.precedent.announcementDate || '',
      announcementNumber: this.precedent.announcementNumber || '',
      contentPosition: this.precedent.contentPosition || '',
      legalAnalysis: this.precedent.legalAnalysis || '',
      judgmentContent: this.precedent.judgmentContent || '',
    });

    const selected = this.courtLevels.find((item) => item.value === this.precedent?.courtLevel);
    this.selectedCourtLevel = selected?.label || this.defaultCourtLevelLabel;
  }

  private validateForm(): void {
    this.formErrors = {};
    const requiredFields = [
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
  }

  private getFormValue(controlName: string): string {
    return (this.precedentForm.get(controlName)?.value ?? '').toString().trim();
  }

  maxDateInput(input: 'announcementDate' | 'approvalDate'): string {
    if (input === 'approvalDate') {
      return this.getFormValue('announcementDate') ? this.getFormValue('announcementDate') : new Date().toISOString().split('T')[0];
    } else {
      return new Date().toISOString().split('T')[0];
    }
  }

  minDateInput(input: 'announcementDate' | 'approvalDate'): string {
    if (input === 'announcementDate') {
      return this.getFormValue('approvalDate') ? this.getFormValue('approvalDate') : '1900-01-01';
    } else {
      return '1900-01-01';
    }
  }
}
