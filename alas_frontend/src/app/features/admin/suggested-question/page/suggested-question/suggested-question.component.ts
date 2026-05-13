import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  CircleHelp,
  FolderOpen,
  Plus,
  Home,
  RefreshCw,
  Pencil,
  Trash2,
  List,
  Search,
  Save,
  X,
} from 'lucide-angular';
import { Subject, takeUntil } from 'rxjs';
import { ConfirmationModalComponent, ConfirmModalConfig } from '@shared/components/confirmation-modal/confirmation-modal.component';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import {
  SuggestedQuestionCategoryResponse,
  SuggestedQuestionResponse,
} from '@features/models/suggested-question.model';
import * as SuggestedQuestionActions from '../../store/suggested-question';
import * as SuggestedQuestionSelectors from '../../store/suggested-question.selector';

@Component({
  selector: 'app-suggested-question',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    ConfirmationModalComponent,
    CustomDropdownComponent,
  ],
  templateUrl: './suggested-question.component.html',
  styleUrl: './suggested-question.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        CircleHelp,
        FolderOpen,
        Plus,
        Home,
        RefreshCw,
        Pencil,
        Trash2,
        List,
        Search,
        Save,
        X,
      }),
    },
  ],
})
export class SuggestedQuestionComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  categories: SuggestedQuestionCategoryResponse[] = [];
  questions: SuggestedQuestionResponse[] = [];
  categoryLoading = false;
  questionLoading = false;
  mutating = false;

  selectedCategoryId: number | null = null;
  searchKeyword = '';
  selectedQuestionCategoryLabel = 'Chọn danh mục';

  editingCategoryId: number | null = null;
  editingQuestionId: number | null = null;

  showDeleteModal = false;
  deleteTarget: 'category' | 'question' | null = null;
  deleteTargetId: number | null = null;
  deleteTargetCategoryId: number | null = null;
  deleteTargetName = '';

  categoryForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
  });

  questionForm = this.fb.group({
    categoryId: [null as number | null, [Validators.required]],
    question: ['', [Validators.required, Validators.maxLength(500)]],
  });

  get categoryDropdownItems(): { label: string; value: string }[] {
    return this.categories.map((category) => ({
      label: category.name,
      value: String(category.id),
    }));
  }

  ngOnInit(): void {
    this.store.select(SuggestedQuestionSelectors.selectSuggestedCategories)
      .pipe(takeUntil(this.destroy$))
      .subscribe((categories) => {
        this.categories = categories ?? [];

        if (this.categories.length === 0) {
          this.selectedCategoryId = null;
          this.selectedQuestionCategoryLabel = 'Chọn danh mục';
          this.questionForm.patchValue({ categoryId: null });
          this.store.dispatch(SuggestedQuestionActions.loadQuestionsSuccess({ questions: [] }));
          return;
        }

        const selectedStillExists = this.categories.some((category) => category.id === this.selectedCategoryId);
        if (!selectedStillExists) {
          this.selectCategory(this.categories[0].id);
        }

        const formCategoryId = this.questionForm.value.categoryId;
        const formCategory = this.categories.find((category) => category.id === formCategoryId);
        this.selectedQuestionCategoryLabel = formCategory?.name || 'Chọn danh mục';
      });

    this.store.select(SuggestedQuestionSelectors.selectSuggestedQuestions)
      .pipe(takeUntil(this.destroy$))
      .subscribe((questions) => {
        this.questions = questions ?? [];
      });

    this.store.select(SuggestedQuestionSelectors.selectSuggestedCategoryLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.categoryLoading = loading;
      });

    this.store.select(SuggestedQuestionSelectors.selectSuggestedQuestionLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.questionLoading = loading;
      });

    this.store.select(SuggestedQuestionSelectors.selectSuggestedMutating)
      .pipe(takeUntil(this.destroy$))
      .subscribe((mutating) => {
        this.mutating = mutating;
      });

    this.store.dispatch(SuggestedQuestionActions.loadCategories());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get filteredQuestions(): SuggestedQuestionResponse[] {
    const keyword = this.searchKeyword.trim().toLowerCase();
    if (!keyword) {
      return this.questions;
    }
    return this.questions.filter((question) =>
      question.question?.toLowerCase().includes(keyword)
    );
  }

  get deleteModalConfig(): ConfirmModalConfig {
    return {
      type: 'danger',
      icon: 'trash-2',
      title: this.deleteTarget === 'category' ? 'Xóa danh mục' : 'Xóa câu hỏi',
      message: this.deleteTarget === 'category'
        ? `Bạn có chắc muốn xóa danh mục "${this.deleteTargetName}" không?`
        : 'Bạn có chắc muốn xóa câu hỏi này không?',
      confirmText: 'Xóa',
      cancelText: 'Hủy',
      isLoading: this.mutating,
    };
  }

  goToHome(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  refreshData(): void {
    this.store.dispatch(SuggestedQuestionActions.loadCategories());
    if (typeof this.selectedCategoryId === 'number') {
      this.store.dispatch(SuggestedQuestionActions.loadQuestions({ categoryId: this.selectedCategoryId }));
    }
  }

  selectCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    this.store.dispatch(SuggestedQuestionActions.loadQuestions({ categoryId }));

    if (!this.editingQuestionId) {
      this.questionForm.patchValue({ categoryId: categoryId });
      const selectedCategory = this.categories.find((category) => category.id === categoryId);
      this.selectedQuestionCategoryLabel = selectedCategory?.name || 'Chọn danh mục';
    }
  }

  onQuestionCategoryChange(event: { label: string; value: string }): void {
    const categoryId = Number(event.value);
    this.selectedQuestionCategoryLabel = event.label;
    this.questionForm.patchValue({ categoryId: Number.isNaN(categoryId) ? null : categoryId });
  }

  submitCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const name = (this.categoryForm.value.name || '').trim();
    if (!name) {
      return;
    }

    if (this.editingCategoryId) {
      this.store.dispatch(SuggestedQuestionActions.updateCategory({
        payload: { id: this.editingCategoryId, name },
      }));
    } else {
      this.store.dispatch(SuggestedQuestionActions.createCategory({
        payload: { name },
      }));
    }

    this.cancelCategoryEdit();
  }

  editCategory(category: SuggestedQuestionCategoryResponse): void {
    this.editingCategoryId = category.id;
    this.categoryForm.patchValue({ name: category.name });
  }

  cancelCategoryEdit(): void {
    this.editingCategoryId = null;
    this.categoryForm.reset({ name: '' });
  }

  askDeleteCategory(category: SuggestedQuestionCategoryResponse): void {
    this.deleteTarget = 'category';
    this.deleteTargetId = category.id;
    this.deleteTargetName = category.name;
    this.showDeleteModal = true;
  }

  submitQuestion(): void {
    if (this.questionForm.invalid) {
      this.questionForm.markAllAsTouched();
      return;
    }

    const categoryId = Number(this.questionForm.value.categoryId);
    const question = (this.questionForm.value.question || '').trim();

    if (!categoryId || !question) {
      return;
    }

    if (this.editingQuestionId) {
      this.store.dispatch(SuggestedQuestionActions.updateQuestion({
        payload: {
          id: this.editingQuestionId,
          categoryId,
          question,
        },
      }));
    } else {
      this.store.dispatch(SuggestedQuestionActions.createQuestion({
        payload: {
          categoryId,
          question,
        },
      }));
    }

    this.cancelQuestionEdit();
  }

  editQuestion(question: SuggestedQuestionResponse): void {
    this.editingQuestionId = question.id;
    this.selectedQuestionCategoryLabel = question.categoryName;
    this.questionForm.patchValue({
      categoryId: question.categoryId,
      question: question.question,
    });
  }

  cancelQuestionEdit(): void {
    this.editingQuestionId = null;
    const currentCategory = this.categories.find((category) => category.id === this.selectedCategoryId);
    this.selectedQuestionCategoryLabel = currentCategory?.name || 'Chọn danh mục';
    this.questionForm.reset({
      categoryId: this.selectedCategoryId,
      question: '',
    });
  }

  askDeleteQuestion(question: SuggestedQuestionResponse): void {
    this.deleteTarget = 'question';
    this.deleteTargetId = question.id;
    this.deleteTargetCategoryId = question.categoryId;
    this.deleteTargetName = question.question;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.deleteTarget || !this.deleteTargetId) {
      return;
    }

    if (this.deleteTarget === 'category') {
      this.store.dispatch(SuggestedQuestionActions.deleteCategory({
        payload: { id: this.deleteTargetId },
      }));
    } else {
      this.store.dispatch(SuggestedQuestionActions.deleteQuestion({
        payload: { id: this.deleteTargetId },
        categoryId: this.deleteTargetCategoryId,
      }));
    }

    this.closeDeleteModal();
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.deleteTarget = null;
    this.deleteTargetId = null;
    this.deleteTargetCategoryId = null;
    this.deleteTargetName = '';
  }

  trackById(_: number, item: { id: number }): number {
    return item.id;
  }

}
