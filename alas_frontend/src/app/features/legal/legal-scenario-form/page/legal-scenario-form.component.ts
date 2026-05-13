import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { forkJoin, Subject, take, takeUntil } from 'rxjs';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import {
  SkeletonPageHeaderComponent,
  SkeletonFilterBarComponent,
} from '@shared/components/skeleton';
import { ToastService } from '@shared/components/toast/toast.service';
import {
  LegalCategory,
  ScenarioReferenceType,
} from '@shared/enums/legal-scenario.enum';
import {
  CreateScenarioRequest,
  EditScenarioRequest,
  LegalCategoryResponse,
  RelatedLaw,
} from '@features/models/legal-scenario.model';
import {
  ArticleBySectionResponse,
  ChapterByDocumentResponse,
  ClauseByArticleResponse,
  EditListReferenceScenarioRequest,
  LegalDocumentResponse,
  ScenarioReferenceRequest,
  ScenarioReferenceResponse,
  SectionByChapterResponse,
} from '@features/models/legal-reference.model';
import * as LegalCaseMngActions from '@features/expert/legal-case-management/store/legal-case-management.action';
import {
  selectCreateLoading,
  selectCreatedScenario,
  selectDetailLoading,
  selectDetailScenario,
  selectEditedScenario,
  selectEditLoading,
  selectLegalCategories,
  selectReferenceLoading,
} from '@features/expert/legal-case-management/store/legal-case-management.selector';
import * as LegalScenarioFormActions from '../store/legal-scenario-form.action';
import {
  selectArticles,
  selectArticlesByDocument,
  selectArticlesByDocumentError,
  selectArticlesByDocumentLoading,
  selectArticlesError,
  selectArticlesLoading,
  selectChapters,
  selectChaptersError,
  selectChaptersLoading,
  selectClauses,
  selectClausesError,
  selectClausesLoading,
  selectDocuments,
  selectDocumentsError,
  selectDocumentsLoading,
  selectSections,
  selectSectionsError,
  selectSectionsLoading,
} from '../store/legal-scenario-form.selector';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  ArrowLeft,
  ArrowRight,
  Save,
  Send,
  X,
  Plus,
  Trash2,
  Edit2,
  Scale,
  FileText,
  BookOpen,
  MessageSquare,
  CheckCircle,
  Tag,
  Clock,
  AlertCircle,
  XCircle,
  Eye,
  ChevronRight,
} from 'lucide-angular';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';

@Component({
  selector: 'app-legal-scenario-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    CustomDropdownComponent,
    SkeletonPageHeaderComponent,
    SkeletonFilterBarComponent,
    EditorModule,
  ],
  templateUrl: './legal-scenario-form.component.html',
  styleUrl: './legal-scenario-form.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        ArrowLeft,
        ArrowRight,
        Save,
        Send,
        X,
        Plus,
        Trash2,
        Edit2,
        Scale,
        FileText,
        BookOpen,
        MessageSquare,
        CheckCircle,
        Tag,
        Clock,
        AlertCircle,
        XCircle,
        Eye,
        ChevronRight,
      }),
    },
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
  ],
})
export class LegalScenarioFormComponent implements OnInit, OnDestroy {
  mode: 'create' | 'view' | 'edit' = 'create';
  scenarioId: number | null = null;
  currentStep = 1;
  totalSteps = 2;
  isdummyChapter = false;

  steps = [
    { number: 1, label: 'Thông tin tình huống' },
    { number: 2, label: 'Luật liên quan' },
  ];

  scenario = {
    scenarioNumber: '',
    title: '',
    category: '',
    summary: '',
    situationDescription: '',
    legalQuestion: '',
    legalAnalysis: '',
    answer: '',
    status: 'DRAFT',
    relatedLaws: [] as RelatedLaw[],
    createdAt: '',
    updatedAt: '',
  };

  // Form cho thêm luật liên quan
  newLawType = '';
  newLawDisplay = '';

  categories: LegalCategoryResponse[] = [];
  createLoading = false;
  editLoading = false;
  private userId: number | null = null;
  private destroy$ = new Subject<void>();

  // Snapshot of the original scenario for change detection
  private originalScenario: {
    title: string;
    category: string;
    summary: string;
    situationDescription: string;
    legalQuestion: string;
    legalAnalysis: string;
    answer: string;
  } | null = null;

  // Snapshot of the original references for change detection
  private originalReferences: ScenarioReferenceResponse[] = [];

  // Validation errors cho Step 1
  validationErrors: Record<string, string> = {};

  // Confirmation popup
  showSaveDraftConfirm = false;
  showFinishConfirm = false;

  // Dropdown danh mục
  selectedCategoryLabel: string | null = null;

  get categoryDropdownItems(): { label: string; value: string }[] {
    return this.categories.map((c) => ({ label: c.name, value: c.code }));
  }

  referenceTypes = [
    { value: 'LAW', label: 'Luật' },
    { value: 'DECREE', label: 'Nghị định' },
    { value: 'CIRCULAR', label: 'Thông tư' },
  ];

  // ====== Step 2: Cascading legal reference dropdown state ======
  createdScenarioId: number | null = null;
  referenceLoading = false;
  addedReferences: ScenarioReferenceResponse[] = [];

  // Cascading data lists
  documentList: LegalDocumentResponse[] = [];
  chapterList: ChapterByDocumentResponse[] = [];
  sectionList: SectionByChapterResponse[] = [];
  articleList: ArticleBySectionResponse[] = [];
  clauseList: ClauseByArticleResponse[] = [];

  // Shortcut: Articles by document (skip chapter/section)
  articleByDocumentList: ArticleBySectionResponse[] = [];

  // Selected values
  selectedDocument: LegalDocumentResponse | null = null;
  selectedChapter: ChapterByDocumentResponse | null = null;
  selectedSection: SectionByChapterResponse | null = null;
  selectedArticle: ArticleBySectionResponse | null = null;
  selectedClause: ClauseByArticleResponse | null = null;

  // Whether article was selected via shortcut (directly from document)
  isShortcutArticleSelection = false;

  // Reference editing state: index of the reference being edited, -1 = adding new
  editingReferenceIndex = -1;
  referenceFormMode: 'add' | 'edit' = 'add';
  referenceFormLoading = false;

  // Dropdown labels
  selectedDocumentLabel: string | null = null;
  selectedChapterLabel: string | null = null;
  selectedSectionLabel: string | null = null;
  selectedArticleLabel: string | null = null;
  selectedClauseLabel: string | null = null;

  // Loading states for each cascading level
  documentsLoading = false;
  chaptersLoading = false;
  sectionsLoading = false;
  articlesLoading = false;
  clausesLoading = false;
  articlesByDocLoading = false;

  get documentDropdownItems(): { label: string; value: string }[] {
    return this.documentList.map((d) => ({
      label: d.title,
      value: JSON.stringify(d),
    }));
  }
  get chapterDropdownItems(): { label: string; value: string }[] {
    return this.chapterList.map((c) => ({
      label: `Chương ${c.chapterNumber}: ${c.title}`,
      value: JSON.stringify(c),
    }));
  }
  get sectionDropdownItems(): { label: string; value: string }[] {
    return this.sectionList.map((s) => ({
      label: this.getSectionLabel(s),
      value: JSON.stringify(s),
    }));
  }
  get articleDropdownItems(): { label: string; value: string }[] {
    return this.articleList.map((a) => ({
      label: `Điều ${a.articleNumber}: ${a.title}`,
      value: JSON.stringify(a),
    }));
  }
  get clauseDropdownItems(): { label: string; value: string }[] {
    return this.clauseList.map((c) => ({
      label: `Khoản ${c.clauseNumber}`,
      value: JSON.stringify(c),
    }));
  }
  get articleByDocumentDropdownItems(): { label: string; value: string }[] {
    return this.articleByDocumentList.map((a) => ({
      label: `Điều ${a.articleNumber}: ${a.title}`,
      value: JSON.stringify(a),
    }));
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private store: Store,
    private actions$: Actions,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    // Load categories từ store
    this.store.dispatch(LegalCaseMngActions.getAllCategories());
    // Reset createdScenario từ lần tạo trước
    this.store.dispatch(LegalCaseMngActions.resetCreatedScenario());
    this.createdScenarioId = null;
    this.store
      .select(selectLegalCategories)
      .pipe(takeUntil(this.destroy$))
      .subscribe((cats) => {
        this.categories = cats || [];
        // Cập nhật label khi categories load xong và đã có scenario.category
        if (this.scenario.category) {
          const found = this.categories.find(
            (c) => c.code === this.scenario.category,
          );
          this.selectedCategoryLabel = found?.name || null;
        }
      });

    // Lấy userId từ auth store
    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.userId = user?.id || null;
      });

    // Loading state cho create
    this.store
      .select(selectCreateLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.createLoading = loading;
      });

    // Created scenario ID (sau khi tạo thành công tại Step 1) → tự chuyển sang Step 2
    this.store
      .select(selectCreatedScenario)
      .pipe(takeUntil(this.destroy$))
      .subscribe((scenario) => {
        if (scenario) {
          this.createdScenarioId = scenario.id;
          // Nếu đang ở Step 1 và vừa tạo xong → chuyển sang Step 2
          if (this.currentStep === 1 && this.mode === 'create') {
            this.showSaveDraftConfirm = false;
            this.currentStep = 2;
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      });

    // Edit loading + success
    this.store
      .select(selectEditLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.editLoading = loading;
      });
    this.store
      .select(selectEditedScenario)
      .pipe(takeUntil(this.destroy$))
      .subscribe((scenario) => {
        if (scenario && this.mode === 'edit' && this.scenarioId) {
          // Reload detail to reflect changes
          this.loadScenario(this.scenarioId);
        }
      });

    // Reference loading
    this.store
      .select(selectReferenceLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.referenceLoading = loading;
      });

    // Step 2 store bindings
    this.store
      .select(selectDocuments)
      .pipe(takeUntil(this.destroy$))
      .subscribe((documents) => {
        this.documentList = documents || [];
      });
    this.store
      .select(selectChapters)
      .pipe(takeUntil(this.destroy$))
      .subscribe((chapters) => {
        this.chapterList = chapters || [];
        this.isdummyChapter = this.hasOnlyDummyChapter();
      });
    this.store
      .select(selectSections)
      .pipe(takeUntil(this.destroy$))
      .subscribe((sections) => {
        this.sectionList = sections || [];
      });
    this.store
      .select(selectArticles)
      .pipe(takeUntil(this.destroy$))
      .subscribe((articles) => {
        this.articleList = articles || [];
      });
    this.store
      .select(selectClauses)
      .pipe(takeUntil(this.destroy$))
      .subscribe((clauses) => {
        this.clauseList = clauses || [];
      });
    this.store
      .select(selectArticlesByDocument)
      .pipe(takeUntil(this.destroy$))
      .subscribe((articles) => {
        this.articleByDocumentList = articles || [];
      });

    this.store
      .select(selectDocumentsLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.documentsLoading = loading;
      });
    this.store
      .select(selectChaptersLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.chaptersLoading = loading;
      });
    this.store
      .select(selectSectionsLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.sectionsLoading = loading;
      });
    this.store
      .select(selectArticlesLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.articlesLoading = loading;
      });
    this.store
      .select(selectClausesLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.clausesLoading = loading;
      });
    this.store
      .select(selectArticlesByDocumentLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.articlesByDocLoading = loading;
      });

    this.store
      .select(selectDocumentsError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        if (error) this.toastService.show(error, 'error');
      });
    this.store
      .select(selectChaptersError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        if (error) this.toastService.show(error, 'error');
      });
    this.store
      .select(selectSectionsError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        if (error) this.toastService.show(error, 'error');
      });
    this.store
      .select(selectArticlesError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        if (error) this.toastService.show(error, 'error');
      });
    this.store
      .select(selectClausesError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        // if (error) this.toastService.show(error, 'error');
      });
    this.store
      .select(selectArticlesByDocumentError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((error) => {
        if (error) this.toastService.show(error, 'error');
      });

    // Listen for editListReferenceScenario success to update originalReferences snapshot
    this.actions$
      .pipe(
        ofType(LegalCaseMngActions.editListReferenceScenarioSuccess),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.originalReferences = this.addedReferences.map((ref) => ({
          ...ref,
        }));
      });

    // Load documents cho Step 2
    this.loadDocuments();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.scenarioId = +id;
      this.createdScenarioId = +id; // Allow adding references to existing scenarios
      const editMode = this.route.snapshot.queryParamMap.get('edit');
      this.mode = editMode === 'true' ? 'edit' : 'view';
      this.loadScenario(this.scenarioId);

      // Support navigating directly to step 2 (link legal references)
      const stepParam = this.route.snapshot.queryParamMap.get('step');
      if (stepParam && +stepParam >= 1 && +stepParam <= this.totalSteps) {
        this.currentStep = +stepParam;
      }
    } else {
      this.mode = 'create';
      // Support linking legal references to an existing scenario from the create route
      const scenarioIdParam =
        this.route.snapshot.queryParamMap.get('scenarioId');
      const stepParam = this.route.snapshot.queryParamMap.get('step');
      if (scenarioIdParam) {
        const existingId = +scenarioIdParam;
        this.scenarioId = existingId;
        this.createdScenarioId = existingId;
        this.mode = 'create';
        this.loadScenario(existingId);
        if (stepParam && +stepParam >= 1 && +stepParam <= this.totalSteps) {
          this.currentStep = +stepParam;
        }
      }
    }
  }

  ngOnDestroy(): void {
    this.store.dispatch(LegalCaseMngActions.resetDetailScenario());
    this.destroy$.next();
    this.destroy$.complete();
  }

  detailLoading = false;

  private loadScenario(id: number): void {
    // Dispatch action to load detail from API
    this.store.dispatch(
      LegalCaseMngActions.getDetailScenario({ payload: { id } }),
    );

    // Subscribe to detail loading state
    this.store
      .select(selectDetailLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.detailLoading = loading;
      });

    // Subscribe to detail scenario from store
    this.store
      .select(selectDetailScenario)
      .pipe(takeUntil(this.destroy$))
      .subscribe((detail) => {
        if (detail) {
          this.scenario = {
            scenarioNumber: detail.scenarioNumber || '',
            title: detail.title || '',
            category: detail.category || '',
            summary: detail.summary || '',
            situationDescription: detail.situationDescription || '',
            legalQuestion: detail.legalQuestion || '',
            legalAnalysis: detail.legalAnalysis || '',
            answer: detail.answer || '',
            status: detail.scenarioStatus || 'DRAFT',
            relatedLaws: detail.relatedLaws
              ? detail.relatedLaws.map((law) => ({
                  type: law.type,
                  scenarioId: law.scenarioId ?? 0,
                  documentId: law.documentId ?? 0,
                  chapterId: law.chapterId ?? 0,
                  sectionId: law.sectionId ?? 0,
                  articleId: law.articleId ?? 0,
                  clauseId: law.clauseId ?? null,
                  displayText: this.normalizeReferenceDisplayText(
                    law.displayText,
                  ),
                }))
              : [],
            createdAt: detail.createdAt || '',
            updatedAt: detail.updatedAt || '',
          };
          // Save snapshot for change detection
          this.originalScenario = {
            title: this.scenario.title,
            category: this.scenario.category,
            summary: this.scenario.summary,
            situationDescription: this.scenario.situationDescription,
            legalQuestion: this.scenario.legalQuestion,
            legalAnalysis: this.scenario.legalAnalysis,
            answer: this.scenario.answer,
          };
          // Update category dropdown label
          if (this.scenario.category && this.categories.length > 0) {
            const found = this.categories.find(
              (c) => c.code === this.scenario.category,
            );
            this.selectedCategoryLabel = found?.name || null;
          }
          // Populate addedReferences for Step 2 display
          this.addedReferences =
            detail.relatedLaws && detail.relatedLaws.length > 0
              ? detail.relatedLaws.map((law) => ({
                  type: law.type as ScenarioReferenceType,
                  displayText: this.normalizeReferenceDisplayText(
                    law.displayText,
                  ),
                  scenarioId: detail.id,
                  documentId: (law as any).documentId ?? 0,
                  chapterId: (law as any).chapterId ?? 0,
                  sectionId: (law as any).sectionId ?? 0,
                  articleId: (law as any).articleId ?? 0,
                  clauseId: (law as any).clauseId ?? null,
                }))
              : [];
          this.originalReferences = this.addedReferences.map((ref) => ({
            ...ref,
          }));
          // Auto-select first reference if already on Step 2
          if (
            this.currentStep === 2 &&
            this.addedReferences.length > 0 &&
            !this.isReadonly &&
            this.editingReferenceIndex < 0
          ) {
            // Small delay to ensure documents are loaded first
            setTimeout(() => this.selectReferenceForEdit(0), 300);
          }
        }
      });
  }

  // === Computed ===

  get isReadonly(): boolean {
    return this.mode === 'view';
  }

  get pageTitle(): string {
    switch (this.mode) {
      case 'create':
        return 'Thêm tình huống mới';
      case 'edit':
        return 'Chỉnh sửa tình huống';
      case 'view':
        return 'Chi tiết tình huống';
    }
  }

  get pageSubtitle(): string {
    switch (this.mode) {
      case 'create':
        return 'Điền đầy đủ thông tin để tạo tình huống pháp lý mới';
      case 'edit':
        return 'Cập nhật thông tin tình huống pháp lý';
      case 'view':
        return 'Xem chi tiết tình huống pháp lý';
    }
  }

  // === Step Navigation ===

  nextStep(): void {
    if (this.currentStep < this.totalSteps) {
      if (this.currentStep === 1 && !this.validateStep1()) {
        return;
      }
      // Nếu chưa tạo scenario (chưa có ID) → hiện popup xác nhận lưu nháp
      if (
        this.currentStep === 1 &&
        this.mode === 'create' &&
        !this.createdScenarioId
      ) {
        this.showSaveDraftConfirm = true;
        return;
      }
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (this.currentStep === 2) {
        this.autoSelectFirstReference();
      }
    }
  }

  onConfirmSaveDraft(): void {
    this.showSaveDraftConfirm = false;
    this.onSaveDraft();
    // Việc chuyển Step 2 sẽ được xử lý trong subscribe selectCreatedScenario
  }

  onCancelSaveDraft(): void {
    this.showSaveDraftConfirm = false;
  }

  prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToStep(step: number): void {
    if (step >= 1 && step <= this.totalSteps) {
      if (
        step > this.currentStep &&
        this.currentStep === 1 &&
        !this.validateStep1()
      ) {
        return;
      }
      this.currentStep = step;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (step === 2) {
        this.autoSelectFirstReference();
      }
    }
  }

  // === Actions ===

  toggleEdit(): void {
    this.mode = this.mode === 'view' ? 'edit' : 'view';
  }

  onCategorySelect(event: { label: string; value: string }): void {
    this.scenario.category = event.value;
    this.selectedCategoryLabel = event.label;
    if (this.validationErrors['category']) {
      delete this.validationErrors['category'];
    }
  }

  private validateStep1(): boolean {
    this.validationErrors = {};
    let valid = true;
    let firstErrorField: string | null = null;

    if (!this.scenario.category) {
      this.validationErrors['category'] = 'Vui lòng chọn danh mục';
      if (!firstErrorField) firstErrorField = 'field-category';
      valid = false;
    }
    if (!this.scenario.title.trim()) {
      this.validationErrors['title'] = 'Vui lòng nhập tiêu đề tình huống';
      if (!firstErrorField) firstErrorField = 'field-title';
      valid = false;
    }
    if (!this.scenario.summary.trim()) {
      this.validationErrors['summary'] = 'Vui lòng nhập tóm tắt';
      if (!firstErrorField) firstErrorField = 'field-summary';
      valid = false;
    }
    if (!this.scenario.situationDescription.trim()) {
      this.validationErrors['situationDescription'] =
        'Vui lòng nhập mô tả tình huống';
      if (!firstErrorField) firstErrorField = 'field-situationDescription';
      valid = false;
    }
    if (!this.scenario.legalQuestion.trim()) {
      this.validationErrors['legalQuestion'] = 'Vui lòng nhập câu hỏi pháp lý';
      if (!firstErrorField) firstErrorField = 'field-legalQuestion';
      valid = false;
    }
    if (!this.scenario.legalAnalysis.trim()) {
      this.validationErrors['legalAnalysis'] =
        'Vui lòng nhập phân tích pháp lý';
      if (!firstErrorField) firstErrorField = 'field-legalAnalysis';
      valid = false;
    }
    if (!this.scenario.answer.trim()) {
      this.validationErrors['answer'] = 'Vui lòng nhập kết luận';
      if (!firstErrorField) firstErrorField = 'field-answer';
      valid = false;
    }

    if (!valid && firstErrorField) {
      this.toastService.show(
        'Vui lòng điền đầy đủ thông tin trước khi tiếp tục',
        'warning',
      );
      setTimeout(() => {
        const el = document.getElementById(firstErrorField!);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
    return valid;
  }

  addRelatedLaw(): void {
    // Deprecated - replaced by addLegalReference()
  }

  removeRelatedLaw(index: number): void {
    this.addedReferences.splice(index, 1);
    // If we were editing the removed item, reset to add mode
    if (this.editingReferenceIndex === index) {
      this.startNewReference();
    } else if (this.editingReferenceIndex > index) {
      this.editingReferenceIndex--;
    }
  }

  // ====== Step 2: Cascading dropdown handlers ======

  private loadDocuments(): void {
    this.store.dispatch(
      LegalScenarioFormActions.loadLegalDocuments({
        payload: { status: 'VALID' },
      }),
    );
  }

  onDocumentSelect(event: { label: string; value: string }): void {
    const doc = JSON.parse(event.value);
    this.selectedDocument = doc;
    this.selectedDocumentLabel = event.label;
    // Reset các cấp dưới
    this.resetFromChapter();
    this.isShortcutArticleSelection = false;
    // Reset shortcut article list
    this.articleByDocumentList = [];

    this.store.dispatch(
      LegalScenarioFormActions.loadChaptersByDocument({
        payload: { documentTitle: doc.title },
      }),
    );
    this.store.dispatch(
      LegalScenarioFormActions.loadArticlesByDocument({
        payload: { documentTitle: doc.title },
      }),
    );
  }

  onArticleByDocumentSelect(event: { label: string; value: string }): void {
    const article = JSON.parse(event.value);
    this.selectedArticle = article;
    this.selectedArticleLabel = event.label;
    this.isShortcutArticleSelection = true;
    // Reset traditional cascade selections below document
    this.selectedChapter = null;
    this.selectedChapterLabel = null;
    this.selectedSection = null;
    this.selectedSectionLabel = null;
    this.selectedClause = null;
    this.selectedClauseLabel = null;
    this.clauseList = [];

    this.store.dispatch(
      LegalScenarioFormActions.loadClausesByArticle({
        payload: {
          documentTitle: this.selectedDocument!.title,
          chapterNumber: (article as any).chapterNumber ?? null,
          sectionNumber: (article as any).sectionNumber ?? null,
          articleNumber: article.articleNumber,
        },
      }),
    );
  }

  onChapterSelect(event: { label: string; value: string }): void {
    const chapter = JSON.parse(event.value);
    this.selectedChapter = chapter;
    this.selectedChapterLabel = event.label;
    // Reset các cấp dưới
    this.resetFromSection();
    // Clear shortcut selection when user picks traditional flow
    this.isShortcutArticleSelection = false;

    this.store.dispatch(
      LegalScenarioFormActions.loadSectionsByChapter({
        payload: {
          documentTitle: this.selectedDocument!.title,
          chapterNumber: chapter.chapterNumber,
        },
      }),
    );

    this.actions$
      .pipe(
        ofType(
          LegalScenarioFormActions.loadSectionsByChapterSuccess,
          LegalScenarioFormActions.loadSectionsByChapterFailure,
        ),
        take(1),
        takeUntil(this.destroy$),
      )
      .subscribe((action) => {
        if (
          action.type ===
          LegalScenarioFormActions.loadSectionsByChapterSuccess.type
        ) {
          const successAction = action as ReturnType<
            typeof LegalScenarioFormActions.loadSectionsByChapterSuccess
          >;
          const autoSelectEvent = this.buildAutoSelectSectionEvent(
            successAction.sections,
          );
          if (autoSelectEvent) {
            // Auto-select when chapter has no real sections (empty list or placeholder null section).
            this.onSectionSelect(autoSelectEvent);
          }
        }
      });
  }

  onSectionSelect(event: { label: string; value: string }): void {
    const section = event.value ? JSON.parse(event.value) : null;
    this.selectedSection = section;
    this.selectedSectionLabel = section ? this.getSectionLabel(section) : null;
    // Reset các cấp dưới
    this.resetFromArticle();
    // Clear shortcut selection
    this.isShortcutArticleSelection = false;

    if (!this.selectedDocument || !this.selectedChapter) {
      return;
    }

    this.store.dispatch(
      LegalScenarioFormActions.loadArticlesBySection({
        payload: {
          documentTitle: this.selectedDocument!.title,
          chapterNumber: this.selectedChapter!.chapterNumber,
          sectionNumber: section?.sectionNumber ?? null,
        },
      }),
    );
  }

  onArticleSelect(event: { label: string; value: string }): void {
    const article = JSON.parse(event.value);
    this.selectedArticle = article;
    this.selectedArticleLabel = event.label;
    // Reset khoản
    this.selectedClause = null;
    this.selectedClauseLabel = null;
    this.clauseList = [];

    this.store.dispatch(
      LegalScenarioFormActions.loadClausesByArticle({
        payload: {
          documentTitle: this.selectedDocument!.title,
          chapterNumber: this.selectedChapter!.chapterNumber,
          sectionNumber: this.selectedSection?.sectionNumber ?? null,
          articleNumber: article.articleNumber,
        },
      }),
    );
  }

  onClauseSelect(event: { label: string; value: string }): void {
    const clause = JSON.parse(event.value);
    this.selectedClause = clause;
    this.selectedClauseLabel = event.label;
  }

  private resetFromChapter(): void {
    this.selectedChapter = null;
    this.selectedChapterLabel = null;
    this.chapterList = [];
    this.isShortcutArticleSelection = false;
    this.resetFromSection();
  }

  private resetFromSection(): void {
    this.selectedSection = null;
    this.selectedSectionLabel = null;
    this.sectionList = [];
    this.resetFromArticle();
  }

  private buildAutoSelectSectionEvent(
    sections: SectionByChapterResponse[] | null | undefined,
  ): { label: string; value: string } | null {
    const normalizedSections = sections || [];

    if (normalizedSections.length === 0) {
      return { label: '', value: '' };
    }

    // Backend may return one placeholder section with null sectionNumber/title.
    if (
      normalizedSections.length === 1 &&
      this.isEmptySectionPlaceholder(normalizedSections[0])
    ) {
      return {
        label: this.getSectionLabel(normalizedSections[0]),
        value: JSON.stringify(normalizedSections[0]),
      };
    }

    return null;
  }

  private isEmptySectionPlaceholder(
    section: SectionByChapterResponse | null | undefined,
  ): boolean {
    if (!section) return false;
    const title = ((section as any).title ?? '').toString().trim();
    const sectionNumber = (section as any).sectionNumber;
    return (sectionNumber == null || sectionNumber === 0) && !title;
  }

  private getSectionLabel(
    section: SectionByChapterResponse | null | undefined,
  ): string {
    if (!section) return '';
    return this.isEmptySectionPlaceholder(section)
      ? 'Chương này hiện không có mục nào, vui lòng chọn điều trực tiếp'
      : `Mục ${section.sectionNumber}: ${section.title}`;
  }

  private resetFromArticle(): void {
    this.selectedArticle = null;
    this.selectedArticleLabel = null;
    this.articleList = [];
    this.selectedClause = null;
    this.selectedClauseLabel = null;
    this.clauseList = [];
  }

  get canAddReference(): boolean {
    // Shortcut: document + article (directly from document)
    if (this.isShortcutArticleSelection) {
      return !!(this.selectedDocument && this.selectedArticle);
    }
    // Some chapters may have no sections, backend returns null listSection.
    if (
      this.selectedDocument &&
      this.selectedChapter &&
      this.sectionList.length === 0
    ) {
      return !!this.selectedArticle;
    }
    // Traditional: document + chapter + section + article
    return !!(
      this.selectedDocument &&
      this.selectedChapter &&
      this.selectedSection &&
      this.selectedArticle
    );
  }

  get currentReferenceType(): ScenarioReferenceType {
    if (this.selectedClause) return ScenarioReferenceType.CLAUSE;
    if (this.selectedArticle) return ScenarioReferenceType.ARTICLE;
    if (this.selectedSection) return ScenarioReferenceType.SECTION;
    if (this.selectedChapter) return ScenarioReferenceType.CHAPTER;
    return ScenarioReferenceType.DOCUMENT;
  }

  get currentDisplayText(): string {
    let text = this.selectedDocument?.title || '';
    if (this.selectedChapter)
      text += ` - Chương ${this.selectedChapter.chapterNumber}: ${this.selectedChapter.title}`;
    if (this.selectedSection) {
      text += this.isEmptySectionPlaceholder(this.selectedSection)
        ? ''
        : ` - Mục ${this.selectedSection.sectionNumber}: ${this.selectedSection.title}`;
    }
    if (this.selectedArticle)
      text += ` - Điều ${this.selectedArticle.articleNumber}: ${this.selectedArticle.title}`;
    if (this.selectedClause)
      text += ` - Khoản ${this.selectedClause.clauseNumber}`;
    return text;
  }

  private normalizeReferenceDisplayText(
    displayText: string | null | undefined,
  ): string {
    const raw = (displayText || '').trim();
    if (!raw) {
      return 'Chương này hiện không có mục nào';
    }
    return raw.replace(
      /\s*-\s*Mục\s*null\s*:\s*null/gi,
      ' - Chương này hiện không có mục nào',
    );
  }

  addLegalReference(): void {
    if (!this.canAddReference) {
      this.toastService.show('Vui lòng chọn ít nhất đến Điều', 'warning');
      return;
    }
    if (!this.createdScenarioId) {
      this.toastService.show(
        'Vui lòng tạo tình huống trước khi thêm luật liên quan',
        'warning',
      );
      return;
    }
    if (!this.userId) {
      this.toastService.show(
        'Không thể xác định người dùng. Vui lòng đăng nhập lại.',
        'error',
      );
      return;
    }

    const payload: ScenarioReferenceRequest = {
      userId: this.userId,
      scenarioId: this.createdScenarioId,
      referenceType: this.currentReferenceType,
      documentId: this.selectedDocument?.id,
      chapterId: this.selectedChapter?.id,
      sectionId: this.selectedSection?.id,
      articleId: this.selectedArticle?.id,
      clauseId: this.selectedClause?.id || undefined,
    };

    // Thêm vào danh sách hiển thị local
    const displayRef: ScenarioReferenceResponse = {
      type: this.currentReferenceType,
      scenarioId: this.createdScenarioId,
      documentId: this.selectedDocument?.id,
      chapterId: this.selectedChapter?.id,
      sectionId: this.selectedSection?.id,
      articleId: this.selectedArticle?.id,
      clauseId: this.selectedClause?.id,
      displayText: this.currentDisplayText,
    };

    if (this.referenceFormMode === 'edit' && this.editingReferenceIndex >= 0) {
      const currentRef = this.addedReferences[this.editingReferenceIndex];
      if (currentRef && this.isSameReference(currentRef, displayRef)) {
        this.toastService.show('Bạn chưa thay đổi lựa chọn nào', 'info');
        return;
      }

      const hasDuplicate = this.addedReferences.some(
        (ref, index) =>
          index !== this.editingReferenceIndex &&
          this.isSameReference(ref, displayRef),
      );
      if (hasDuplicate) {
        this.toastService.show(
          'Luật liên quan đã tồn tại trong danh sách',
          'warning',
        );
        return;
      }
      // Update existing reference in list
      this.addedReferences[this.editingReferenceIndex] = displayRef;
      this.toastService.show('Đã cập nhật luật liên quan', 'success');
    } else {
      const hasDuplicate = this.addedReferences.some((ref) =>
        this.isSameReference(ref, displayRef),
      );
      if (hasDuplicate) {
        this.toastService.show(
          'Luật liên quan đã tồn tại trong danh sách',
          'warning',
        );
        return;
      }

      // Add new reference
      if (this.mode === 'create') {
        this.store.dispatch(
          LegalCaseMngActions.createScenarioLegalReference({ payload }),
        );
        this.actions$
          .pipe(
            ofType(
              LegalCaseMngActions.createScenarioLegalReferenceSuccess,
              LegalCaseMngActions.createScenarioLegalReferenceFailure,
            ),
            take(1),
            takeUntil(this.destroy$),
          )
          .subscribe((action) => {
            if (
              action.type ===
              LegalCaseMngActions.createScenarioLegalReferenceSuccess.type
            ) {
              const exists = this.addedReferences.some((ref) =>
                this.isSameReference(ref, displayRef),
              );
              if (!exists) {
                this.addedReferences.push(displayRef);
              }
              this.resetReferenceForm();
              this.editingReferenceIndex = -1;
              this.referenceFormMode = 'add';
            }
          });
        return;
      }

      // Edit mode: add locally and save all later.
      this.addedReferences.push(displayRef);
    }

    // Reset form and switch to add mode
    this.resetReferenceForm();
    this.editingReferenceIndex = -1;
    this.referenceFormMode = 'add';
  }

  private isSameReference(
    a: ScenarioReferenceResponse,
    b: ScenarioReferenceResponse,
  ): boolean {
    const normalizeId = (value: number | null | undefined) => value ?? null;

    return (
      a.type === b.type &&
      normalizeId(a.documentId) === normalizeId(b.documentId) &&
      normalizeId(a.chapterId) === normalizeId(b.chapterId) &&
      normalizeId(a.sectionId) === normalizeId(b.sectionId) &&
      normalizeId(a.articleId) === normalizeId(b.articleId) &&
      normalizeId(a.clauseId) === normalizeId(b.clauseId)
    );
  }

  resetReferenceForm(): void {
    this.selectedDocument = null;
    this.selectedDocumentLabel = null;
    this.isShortcutArticleSelection = false;
    this.articleByDocumentList = [];
    this.resetFromChapter();
  }

  /** Switch to "add new" mode: clear form and deselect any reference */
  startNewReference(): void {
    this.editingReferenceIndex = -1;
    this.referenceFormMode = 'add';
    this.resetReferenceForm();
  }

  /** User clicks on a reference in the list → populate form for editing */
  selectReferenceForEdit(index: number): void {
    if (this.isReadonly) return;
    const ref = this.addedReferences[index];
    if (!ref) return;

    this.editingReferenceIndex = index;
    this.referenceFormMode = 'edit';
    this.referenceFormLoading = true;

    // Reset current selections
    this.resetReferenceForm();

    // Find the document in the already-loaded list by ID
    const doc = this.documentList.find((d) => d.id === ref.documentId);
    if (!doc) {
      this.referenceFormLoading = false;
      this.toastService.show(
        'Không tìm thấy văn bản gốc, vui lòng chọn lại',
        'warning',
      );
      return;
    }

    this.selectedDocument = doc;
    this.selectedDocumentLabel = doc.title;

    this.store.dispatch(
      LegalScenarioFormActions.loadChaptersByDocument({
        payload: { documentTitle: doc.title },
      }),
    );
    this.store.dispatch(
      LegalScenarioFormActions.loadArticlesByDocument({
        payload: { documentTitle: doc.title },
      }),
    );

    forkJoin([
      this.actions$.pipe(
        ofType(
          LegalScenarioFormActions.loadChaptersByDocumentSuccess,
          LegalScenarioFormActions.loadChaptersByDocumentFailure,
        ),
        take(1),
      ),
      this.actions$.pipe(
        ofType(
          LegalScenarioFormActions.loadArticlesByDocumentSuccess,
          LegalScenarioFormActions.loadArticlesByDocumentFailure,
        ),
        take(1),
      ),
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ([chaptersAction, articlesAction]) => {
          if (
            chaptersAction.type ===
              LegalScenarioFormActions.loadChaptersByDocumentFailure.type ||
            articlesAction.type ===
              LegalScenarioFormActions.loadArticlesByDocumentFailure.type
          ) {
            this.referenceFormLoading = false;
            return;
          }
          this.cascadeLoadForEdit(ref);
        },
        error: () => {
          this.referenceFormLoading = false;
        },
      });
  }

  /** Cascade-load chapter → section → article → clause for editing a reference */
  private cascadeLoadForEdit(ref: ScenarioReferenceResponse): void {
    // Find chapter (use != null to handle both null and undefined, but allow 0)
    const hasChapter = ref.chapterId != null && ref.chapterId > 0;
    const hasArticle = ref.articleId != null && ref.articleId > 0;

    if (hasChapter) {
      const chapter = this.chapterList.find((c) => c.id === ref.chapterId);
      if (chapter) {
        this.selectedChapter = chapter;
        this.selectedChapterLabel = `Chương ${chapter.chapterNumber}: ${chapter.title}`;
        this.isShortcutArticleSelection = false;

        this.store.dispatch(
          LegalScenarioFormActions.loadSectionsByChapter({
            payload: {
              documentTitle: this.selectedDocument!.title,
              chapterNumber: chapter.chapterNumber,
            },
          }),
        );

        this.actions$
          .pipe(
            ofType(
              LegalScenarioFormActions.loadSectionsByChapterSuccess,
              LegalScenarioFormActions.loadSectionsByChapterFailure,
            ),
            take(1),
            takeUntil(this.destroy$),
          )
          .subscribe((action) => {
            if (
              action.type ===
              LegalScenarioFormActions.loadSectionsByChapterSuccess.type
            ) {
              this.cascadeLoadSection(ref);
            } else {
              this.referenceFormLoading = false;
            }
          });
      } else {
        this.referenceFormLoading = false;
      }
    } else if (hasArticle) {
      // Shortcut: article directly from document (no chapter)
      this.isShortcutArticleSelection = true;
      const article = this.articleByDocumentList.find(
        (a) => a.id === ref.articleId,
      );
      if (article) {
        this.selectedArticle = article;
        this.selectedArticleLabel = `Điều ${article.articleNumber}: ${article.title}`;
        this.cascadeLoadClause(ref);
      } else {
        this.referenceFormLoading = false;
      }
    } else {
      this.referenceFormLoading = false;
    }
  }

  private cascadeLoadSection(ref: ScenarioReferenceResponse): void {
    const hasSection = ref.sectionId != null && ref.sectionId > 0;
    if (hasSection) {
      const section = this.sectionList.find((s) => s.id === ref.sectionId);
      if (section) {
        this.selectedSection = section;
        this.selectedSectionLabel = this.getSectionLabel(section);

        this.store.dispatch(
          LegalScenarioFormActions.loadArticlesBySection({
            payload: {
              documentTitle: this.selectedDocument!.title,
              chapterNumber: this.selectedChapter!.chapterNumber,
              sectionNumber: section.sectionNumber,
            },
          }),
        );

        this.actions$
          .pipe(
            ofType(
              LegalScenarioFormActions.loadArticlesBySectionSuccess,
              LegalScenarioFormActions.loadArticlesBySectionFailure,
            ),
            take(1),
            takeUntil(this.destroy$),
          )
          .subscribe((action) => {
            if (
              action.type ===
              LegalScenarioFormActions.loadArticlesBySectionSuccess.type
            ) {
              this.cascadeLoadArticle(ref);
            } else {
              this.referenceFormLoading = false;
            }
          });
      } else {
        this.referenceFormLoading = false;
      }
    } else {
      this.referenceFormLoading = false;
    }
  }

  private cascadeLoadArticle(ref: ScenarioReferenceResponse): void {
    const hasArticle = ref.articleId != null && ref.articleId > 0;
    if (hasArticle) {
      const article = this.articleList.find((a) => a.id === ref.articleId);
      if (article) {
        this.selectedArticle = article;
        this.selectedArticleLabel = `Điều ${article.articleNumber}: ${article.title}`;
        this.cascadeLoadClause(ref);
      } else {
        this.referenceFormLoading = false;
      }
    } else {
      this.referenceFormLoading = false;
    }
  }

  private cascadeLoadClause(ref: ScenarioReferenceResponse): void {
    const hasClause = ref.clauseId != null && ref.clauseId > 0;
    if (hasClause && this.selectedArticle && this.selectedDocument) {
      this.store.dispatch(
        LegalScenarioFormActions.loadClausesByArticle({
          payload: {
            documentTitle: this.selectedDocument.title,
            chapterNumber:
              this.selectedChapter?.chapterNumber ??
              (this.selectedArticle as any).chapterNumber ??
              null,
            sectionNumber:
              this.selectedSection?.sectionNumber ??
              (this.selectedArticle as any).sectionNumber ??
              null,
            articleNumber: this.selectedArticle.articleNumber,
          },
        }),
      );

      this.actions$
        .pipe(
          ofType(
            LegalScenarioFormActions.loadClausesByArticleSuccess,
            LegalScenarioFormActions.loadClausesByArticleFailure,
          ),
          take(1),
          takeUntil(this.destroy$),
        )
        .subscribe((action) => {
          if (
            action.type ===
            LegalScenarioFormActions.loadClausesByArticleSuccess.type
          ) {
            const successAction = action as ReturnType<
              typeof LegalScenarioFormActions.loadClausesByArticleSuccess
            >;
            const clause = successAction.clauses.find(
              (c) => c.id === ref.clauseId,
            );
            if (clause) {
              this.selectedClause = clause;
              this.selectedClauseLabel = `Khoản ${clause.clauseNumber}`;
            }
          }
          this.referenceFormLoading = false;
        });
    } else {
      this.referenceFormLoading = false;
    }
  }

  onFinish(): void {
    // In edit mode, check for unsaved reference changes
    if (
      this.mode === 'edit' &&
      this.currentStep === 2 &&
      this.hasReferencesChanged()
    ) {
      this.showFinishConfirm = true;
      return;
    }
    this.router.navigate(['expert/legal-case-management']);
  }

  onConfirmFinishWithoutSaving(): void {
    this.showFinishConfirm = false;
    this.router.navigate(['expert/legal-case-management']);
  }

  onConfirmFinishWithSaving(): void {
    this.showFinishConfirm = false;
    this.onSaveReferenceChanges();
    this.router.navigate(['expert/legal-case-management']);
  }

  onCancelFinish(): void {
    this.showFinishConfirm = false;
  }

  /** Auto-select the first reference for editing when entering Step 2 */
  private autoSelectFirstReference(): void {
    if (this.addedReferences.length > 0 && !this.isReadonly) {
      this.selectReferenceForEdit(0);
    }
  }

  onSaveDraft(): void {
    if (this.mode === 'create') {
      if (!this.userId) {
        this.toastService.show(
          'Không thể xác định người dùng. Vui lòng đăng nhập lại.',
          'error',
        );
        return;
      }
      if (!this.scenario.title.trim()) {
        this.toastService.show('Vui lòng nhập tiêu đề tình huống', 'warning');
        return;
      }
      if (!this.scenario.category) {
        this.toastService.show('Vui lòng chọn danh mục', 'warning');
        return;
      }
      const payload: CreateScenarioRequest = {
        title: this.scenario.title,
        legalCategory: this.scenario.category as LegalCategory,
        summary: this.scenario.summary,
        situationDescription: this.scenario.situationDescription,
        legalQuestion: this.scenario.legalQuestion,
        legalAnalysis: this.scenario.legalAnalysis,
        answer: this.scenario.answer,
        userId: this.userId,
      };
      this.store.dispatch(LegalCaseMngActions.createScenario({ payload }));
    } else if (this.mode === 'edit') {
      this.dispatchEditScenario();
    }
  }

  onSaveChanges(): void {
    if (!this.validateStep1()) {
      return;
    }
    this.dispatchEditScenario();
  }

  onSaveReferenceChanges(): void {
    if (!this.userId) {
      this.toastService.show(
        'Không thể xác định người dùng. Vui lòng đăng nhập lại.',
        'error',
      );
      return;
    }
    if (!this.scenarioId) {
      this.toastService.show(
        'Không tìm thấy ID tình huống để chỉnh sửa.',
        'error',
      );
      return;
    }
    if (!this.hasReferencesChanged()) {
      this.toastService.show(
        'Bạn chưa thay đổi danh sách luật liên quan',
        'info',
      );
      return;
    }

    const references: ScenarioReferenceRequest[] = this.addedReferences.map(
      (ref) => ({
        userId: this.userId!,
        scenarioId: this.scenarioId!,
        referenceType: ref.type as ScenarioReferenceType,
        documentId: ref.documentId,
        chapterId: ref.chapterId,
        sectionId: ref.sectionId,
        articleId: ref.articleId,
        clauseId: ref.clauseId,
      }),
    );

    const payload: EditListReferenceScenarioRequest = {
      userId: this.userId,
      scenarioId: this.scenarioId,
      references: references,
    };
    this.store.dispatch(
      LegalCaseMngActions.editListReferenceScenario({ payload }),
    );
  }

  private hasReferencesChanged(): boolean {
    if (this.addedReferences.length !== this.originalReferences.length)
      return true;
    for (let i = 0; i < this.addedReferences.length; i++) {
      const current = this.addedReferences[i];
      const original = this.originalReferences[i];
      if (
        current.type !== original.type ||
        current.documentId !== original.documentId ||
        current.chapterId !== original.chapterId ||
        current.sectionId !== original.sectionId ||
        current.articleId !== original.articleId ||
        current.clauseId !== original.clauseId
      ) {
        return true;
      }
    }
    return false;
  }

  private hasScenarioChanged(): boolean {
    if (!this.originalScenario) return true;
    return (
      this.scenario.title !== this.originalScenario.title ||
      this.scenario.category !== this.originalScenario.category ||
      this.scenario.summary !== this.originalScenario.summary ||
      this.scenario.situationDescription !==
        this.originalScenario.situationDescription ||
      this.scenario.legalQuestion !== this.originalScenario.legalQuestion ||
      this.scenario.legalAnalysis !== this.originalScenario.legalAnalysis ||
      this.scenario.answer !== this.originalScenario.answer
    );
  }

  private dispatchEditScenario(): void {
    if (!this.hasScenarioChanged()) {
      this.toastService.show('Bạn chưa thay đổi gì cả', 'info');
      return;
    }
    if (!this.userId) {
      this.toastService.show(
        'Không thể xác định người dùng. Vui lòng đăng nhập lại.',
        'error',
      );
      return;
    }
    if (!this.scenarioId) {
      this.toastService.show(
        'Không tìm thấy ID tình huống để chỉnh sửa.',
        'error',
      );
      return;
    }
    const payload: EditScenarioRequest = {
      scenarioId: this.scenarioId,
      title: this.scenario.title,
      legalCategory: this.scenario.category as LegalCategory,
      summary: this.scenario.summary,
      situationDescription: this.scenario.situationDescription,
      legalQuestion: this.scenario.legalQuestion,
      legalAnalysis: this.scenario.legalAnalysis,
      answer: this.scenario.answer,
      userId: this.userId,
    };
    this.store.dispatch(LegalCaseMngActions.editScenario({ payload }));
  }

  onCancel(): void {
    if (this.mode === 'edit' && this.scenarioId) {
      this.mode = 'view';
      this.loadScenario(this.scenarioId);
    } else {
      this.router.navigate(['expert/legal-case-management']);
    }
  }

  goBack(): void {
    this.router.navigate(['expert/legal-case-management']);
  }

  // === UI Helpers ===

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      DRAFT: 'bg-gray-100 text-gray-700 border-gray-200',
      PENDING_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
      APPROVED: 'bg-green-50 text-green-700 border-green-200',
      REJECTED: 'bg-red-50 text-red-700 border-red-200',
    };
    return classMap[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getStatusLabel(status: string): string {
    const labelMap: Record<string, string> = {
      DRAFT: 'Nháp',
      PENDING_REVIEW: 'Chờ duyệt',
      APPROVED: 'Đã duyệt',
      REJECTED: 'Từ chối',
    };
    return labelMap[status] || status;
  }

  getCategoryClass(category: string): string {
    const classMap: Record<string, string> = {
      HINH_SU: 'bg-red-50 text-red-700 border-red-200',
      'Hình sự': 'bg-red-50 text-red-700 border-red-200',
      DAN_SU: 'bg-blue-50 text-blue-700 border-blue-200',
      'Dân sự': 'bg-blue-50 text-blue-700 border-blue-200',
      LAO_DONG: 'bg-amber-50 text-amber-700 border-amber-200',
      'Lao động': 'bg-amber-50 text-amber-700 border-amber-200',
      'Thương mại': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Hành chính': 'bg-purple-50 text-purple-700 border-purple-200',
    };
    return classMap[category] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getCategoryLabel(category: string): string {
    const found = this.categories.find((c) => c.code === category);
    return found?.name || category;
  }

  getReferenceTypeLabel(type: string): string {
    const labelMap: Record<string, string> = {
      DOCUMENT: 'Văn bản',
      CHAPTER: 'Chương',
      SECTION: 'Mục',
      ARTICLE: 'Điều',
      CLAUSE: 'Khoản',
      LAW: 'Luật',
      DECREE: 'Nghị định',
      CIRCULAR: 'Thông tư',
    };
    return labelMap[type] || type;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  viewLawDetail(ref: any): void {
    if (ref.documentId) {
      this.router.navigate(['/legalDocumentDetail', ref.documentId]);
    }
  }

  hasOnlyDummyChapter(): boolean {
    if (this.chapterList.length === 0) return false;
    
    // Nếu tất cả các chương đều là dummy (thường chỉ trả về 1 chương dummy)
    return this.chapterList.every(chapter => {
      const title = ((chapter as any).title ?? '').toString().trim();
      const chapterNumber = (chapter as any).chapterNumber;
      return chapterNumber == null && !title;
    });
  }

  private isDummyChapter(chapter: ChapterByDocumentResponse | null | undefined): boolean {
    if (!chapter) return false;
    const title = ((chapter as any).title ?? '').toString().trim();
    const chapterNumber = (chapter as any).chapterNumber;
    return chapterNumber == null && !title;
  }
}
