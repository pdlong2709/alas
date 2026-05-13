import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ViewEncapsulation,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, first } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { LegalDocument } from '@features/models/legal-document.model';
import {
  RelationshipInfo,
  CreateRelationshipRequest,
  UpdateRelationshipRequest,
  ReferenceUnit,
  DocumentRelationshipType,
  SubRelationshipResponse,
  CreateSubRelationshipRequest,
  UpdateSubRelationshipRequest,
} from '@features/models/document-relationship.model';
import * as DocumentRelationshipActions from '../store/document-relationship.action';
import * as DocumentRelationshipSelectors from '../store/document-relationship.selector';
import { ToastService } from '@shared/components/toast/toast.service';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { ToastComponent } from '@shared/components/toast/toast.component';
import {
  LegalUnitService,
  Chapter,
  Section,
  Article,
  Clause,
} from '../../services/legal-unit.service';
import { DocumentRelationshipService } from '../../services/document-relationship.service';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  FileText,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  X,
  GitBranch,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Network,
  Save,
  AlertTriangle,
  HelpCircle,
  Link,
  Lock,
  ChevronRight,
} from 'lucide-angular';

export interface DropdownItem {
  label: string;
  value: string;
}

export type SelectionMode = 'quick' | 'structure' | null;

export interface SubRelationshipForm {
  id?: number;
  groupId?: number;
  sourceUnits: ReferenceUnit[];
  targetUnits: ReferenceUnit[];
  isExpanded?: boolean;
  sourceSelectionMode: SelectionMode;
  targetSelectionMode: SelectionMode;
  sourceChapter: Chapter | null;
  sourceSection: Section | null;
  sourceArticle: Article | null;
  sourceClause: Clause | null;
  sourceChapters: Chapter[];
  sourceSections: Section[];
  sourceArticles: Article[];
  sourceClauses: Clause[];
  sourceChaptersLoading: boolean;
  sourceSectionsLoading: boolean;
  sourceArticlesLoading: boolean;
  sourceClausesLoading: boolean;
  targetChapter: Chapter | null;
  targetSection: Section | null;
  targetArticle: Article | null;
  targetClause: Clause | null;
  targetChapters: Chapter[];
  targetSections: Section[];
  targetArticles: Article[];
  targetClauses: Clause[];
  targetChaptersLoading: boolean;
  targetSectionsLoading: boolean;
  targetArticlesLoading: boolean;
  targetClausesLoading: boolean;
  isNew?: boolean;
  isDeleted?: boolean;
  originalSourceUnits?: ReferenceUnit[];
  originalTargetUnits?: ReferenceUnit[];
  validationErrors?: string[];
}

export interface DeleteConfirmData {
  subId: number;
  subGroupId: number;
  subIndex: number;
  displayText: string;
}

export const RELATIONSHIP_TYPES = [
  {
    value: DocumentRelationshipType.GUIDES,
    label: 'Hướng dẫn',
    bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  {
    value: DocumentRelationshipType.AMENDS,
    label: 'Sửa đổi',
    bgClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  {
    value: DocumentRelationshipType.SUPPLEMENTS,
    label: 'Bổ sung',
    bgClass: 'bg-purple-50 text-purple-700 border-purple-200',
    dotClass: 'bg-purple-500',
  },
  {
    value: DocumentRelationshipType.REPLACES,
    label: 'Thay thế',
    bgClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  {
    value: DocumentRelationshipType.INVALIDATES,
    label: 'Tham chiếu',
    bgClass: 'bg-slate-50 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
];

const VALID_RELATIONSHIP_TYPES = [
  'GUIDES',
  'AMENDS',
  'SUPPLEMENTS',
  'REPLACES',
  'INVALIDATES',
];

function createEmptySubForm(): SubRelationshipForm {
  return {
    sourceUnits: [],
    targetUnits: [],
    isExpanded: true,
    sourceSelectionMode: null,
    targetSelectionMode: null,
    sourceChapter: null,
    sourceSection: null,
    sourceArticle: null,
    sourceClause: null,
    sourceChapters: [],
    sourceSections: [],
    sourceArticles: [],
    sourceClauses: [],
    sourceChaptersLoading: false,
    sourceSectionsLoading: false,
    sourceArticlesLoading: false,
    sourceClausesLoading: false,
    targetChapter: null,
    targetSection: null,
    targetArticle: null,
    targetClause: null,
    targetChapters: [],
    targetSections: [],
    targetArticles: [],
    targetClauses: [],
    targetChaptersLoading: false,
    targetSectionsLoading: false,
    targetArticlesLoading: false,
    targetClausesLoading: false,
    isNew: true,
    validationErrors: [],
  };
}

function mergeAndFilterSubRelationships(
  rawData: SubRelationshipResponse[],
): SubRelationshipResponse[] {
  return rawData.filter((sub) => {
    const sourceHasNonDoc = sub.sourceUnits.some((u) => u.type !== 'DOCUMENT');
    const targetHasNonDoc = sub.targetUnits.some((u) => u.type !== 'DOCUMENT');
    return sourceHasNonDoc || targetHasNonDoc;
  });
}

@Component({
  selector: 'app-document-relationship-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    CustomDropdownComponent,
    ToastComponent,
  ],
  templateUrl: './document-relationship-management.component.html',
  styleUrls: ['./document-relationship-management.component.scss'],
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        FileText,
        Plus,
        Edit2,
        Trash2,
        ChevronDown,
        X,
        GitBranch,
        RefreshCw,
        ArrowUp,
        ArrowDown,
        Network,
        Save,
        AlertTriangle,
        HelpCircle,
        Link,
        Lock,
        ChevronRight,
      }),
    },
  ],
})
export class DocumentRelationshipManagementComponent
  implements OnInit, OnDestroy
{
  private destroy$ = new Subject<void>();
  private store = inject(Store);
  private toast = inject(ToastService);
  private unitSvc = inject(LegalUnitService);
  private relationshipSvc = inject(DocumentRelationshipService);

  documents$ = this.store.select(DocumentRelationshipSelectors.selectDocuments);
  selectedDocument$ = this.store.select(
    DocumentRelationshipSelectors.selectSelectedDocument,
  );
  parents$ = this.store.select(DocumentRelationshipSelectors.selectParents);
  children$ = this.store.select(DocumentRelationshipSelectors.selectChildren);
  isLoading$ = this.store.select(DocumentRelationshipSelectors.selectIsLoading);
  error$ = this.store.select(DocumentRelationshipSelectors.selectError);
  isSubmitting$ = this.store.select(
    DocumentRelationshipSelectors.selectIsSubmitting,
  );

  allDocuments: LegalDocument[] = [];
  selectedDocumentId: number | null = null;
  selectedDocumentTitle = '';
  selectedDocumentCode = '';
  selectedDocumentObj: LegalDocument | null = null;
  isSubmitting = false;
  showGuide = false;
  showCreateModal = false;
  showEditModal = false;
  showDeleteConfirm = false;
  deleteTarget: { id: number; title: string } | null = null;
  showDeleteSubConfirm = false;
  deleteSubTarget: DeleteConfirmData | null = null;
  activeDropdownId: string | null = null;

  @ViewChild('subRelationshipEnd') subRelationshipEnd!: ElementRef;
  @ViewChild('editSubRelationshipEnd') editSubRelationshipEnd!: ElementRef;

  createForm = {
    targetDoc: null as LegalDocument | null,
    mainRelationshipType: null as string | null,
    effectiveDate: '',
    note: '',
    subRelationships: [] as SubRelationshipForm[],
  };
  existingMainRelationship: RelationshipInfo | null = null;

  editForm = {
    relationshipId: null as number | null,
    relationshipType: '',
    effectiveDate: '',
    note: '',
    subRelationships: [] as SubRelationshipForm[],
    targetDoc: null as LegalDocument | null,
  };
  editingRelation: RelationshipInfo | null = null;
  isLoadingEditSubs = false;

  documentDropdownItems: DropdownItem[] = [];
  readonly relationshipTypeItems: DropdownItem[] = RELATIONSHIP_TYPES.map(
    (t) => ({ label: t.label, value: t.value }),
  );
  readonly relationshipTypes = RELATIONSHIP_TYPES;

  ngOnInit(): void {
    this.store.dispatch(DocumentRelationshipActions.loadDocuments());
    this.documents$.pipe(takeUntil(this.destroy$)).subscribe((docs) => {
      this.allDocuments = docs;
      this.buildDocumentDropdown();
    });
    this.selectedDocument$.pipe(takeUntil(this.destroy$)).subscribe((doc) => {
      this.selectedDocumentId = doc?.id ?? null;
      this.selectedDocumentTitle = doc?.title ?? '';
      this.selectedDocumentCode = doc?.documentCode ?? '';
      this.selectedDocumentObj = doc;
      this.buildDocumentDropdown();
    });
    this.error$
      .pipe(
        takeUntil(this.destroy$),
        filter((e) => !!e),
      )
      .subscribe((e) => this.toast.error(e || 'Đã xảy ra lỗi'));
    this.isSubmitting$
      .pipe(takeUntil(this.destroy$))
      .subscribe((val) => (this.isSubmitting = val));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.store.dispatch(DocumentRelationshipActions.resetState());
  }

  // ==================== VALIDATION METHODS ====================

  private validateRelationshipType(type: string | null): {
    isValid: boolean;
    error: string | null;
  } {
    if (!type || type.trim() === '') {
      return { isValid: false, error: 'Loại quan hệ không được để trống' };
    }
    if (!VALID_RELATIONSHIP_TYPES.includes(type)) {
      return { isValid: false, error: `Loại quan hệ '${type}' không hợp lệ` };
    }
    return { isValid: true, error: null };
  }

  private validateDocumentPair(
    sourceId: number | null,
    targetId: number | null,
  ): { isValid: boolean; error: string | null } {
    if (!sourceId) {
      return { isValid: false, error: 'Văn bản nguồn không hợp lệ' };
    }
    if (!targetId) {
      return { isValid: false, error: 'Văn bản đích không được để trống' };
    }
    if (sourceId === targetId) {
      return {
        isValid: false,
        error: 'Văn bản nguồn và văn bản đích không thể giống nhau',
      };
    }
    return { isValid: true, error: null };
  }

  private validateEffectiveDate(date: string): {
    isValid: boolean;
    error: string | null;
  } {
    if (!date || date.trim() === '') {
      return { isValid: true, error: null };
    }
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return {
        isValid: false,
        error: 'Ngày hiệu lực phải có định dạng YYYY-MM-DD',
      };
    }
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return { isValid: false, error: 'Ngày hiệu lực không hợp lệ' };
    }
    return { isValid: true, error: null };
  }

  private validateReferenceUnit(
    unit: ReferenceUnit,
    index: number,
    side: string,
  ): string | null {
    if (!unit.type || unit.type.trim() === '') {
      return `${side} unit[${index}]: Loại unit không được để trống`;
    }

    const validTypes = ['CHAPTER', 'SECTION', 'ARTICLE', 'CLAUSE', 'DOCUMENT'];
    if (!validTypes.includes(unit.type)) {
      return `${side} unit[${index}]: Loại unit '${unit.type}' không hợp lệ`;
    }

    if (unit.type !== 'DOCUMENT' && (!unit.id || unit.id <= 0)) {
      return `${side} unit[${index}]: ID không hợp lệ`;
    }

    return null;
  }

  private validateReferenceUnits(
    units: ReferenceUnit[],
    side: string,
    allowEmpty: boolean = true,
  ): string[] {
    const errors: string[] = [];

    if (!units || units.length === 0) {
      if (!allowEmpty) {
        errors.push(
          `${side === 'source' ? 'Nguồn' : 'Đích'} không được để trống khi tạo mới quan hệ chi tiết`,
        );
      }
      return errors;
    }

    const seen = new Set<string>();
    for (let i = 0; i < units.length; i++) {
      const unit = units[i];
      if (unit.type !== 'DOCUMENT') {
        const key = `${unit.type}_${unit.id}`;
        if (seen.has(key)) {
          errors.push(
            `${side === 'source' ? 'Nguồn' : 'Đích'}: Unit ${unit.type} ID ${unit.id} bị trùng lặp`,
          );
        }
        seen.add(key);
      }

      const error = this.validateReferenceUnit(
        unit,
        i,
        side === 'source' ? 'Nguồn' : 'Đích',
      );
      if (error) errors.push(error);
    }

    return errors;
  }

  private validateSubRelationship(
    sub: SubRelationshipForm,
    index: number,
  ): string[] {
    const errors: string[] = [];

    const sourceEmpty = !sub.sourceUnits || sub.sourceUnits.length === 0;
    const targetEmpty = !sub.targetUnits || sub.targetUnits.length === 0;

    // Check: không được để cả sourceUnits lẫn targetUnits đều rỗng
    if (sourceEmpty && targetEmpty) {
      errors.push(
        `Quan hệ chi tiết #${index + 1}: Phải có ít nhất một bên (nguồn hoặc đích) chứa thành phần cụ thể`,
      );
    }

    // Validate source units
    if (!sourceEmpty) {
      const sourceErrors = this.validateReferenceUnits(
        sub.sourceUnits,
        'source',
        false,
      );
      errors.push(...sourceErrors);
    }

    // Validate target units
    if (!targetEmpty) {
      const targetErrors = this.validateReferenceUnits(
        sub.targetUnits,
        'target',
        false,
      );
      errors.push(...targetErrors);
    }

    return errors;
  }

  private validateSubRelationships(subs: SubRelationshipForm[]): {
    isValid: boolean;
    errors: string[];
  } {
    const allErrors: string[] = [];
    const seenPairs = new Set<string>();
    let hasValidSub = false;

    for (let i = 0; i < subs.length; i++) {
      const sub = subs[i];
      if (sub.isDeleted) continue;

      hasValidSub = true;

      // Validate individual sub
      const subErrors = this.validateSubRelationship(sub, i);
      allErrors.push(...subErrors);

      // Kiểm tra trùng lặp giữa các sub trong cùng request
      const sourceKey = this.buildUnitKeySetString(sub.sourceUnits);
      const targetKey = this.buildUnitKeySetString(sub.targetUnits);
      const pairKey = `${sourceKey}|${targetKey}`;

      if (seenPairs.has(pairKey)) {
        allErrors.push(
          `Quan hệ chi tiết #${i + 1}: Bị trùng lặp với một quan hệ chi tiết khác`,
        );
      }
      seenPairs.add(pairKey);

      // Store validation errors on sub for UI display
      sub.validationErrors = subErrors;
    }

    // Nếu không có sub nào (và đang tạo mới main relationship) thì không sao
    // Chỉ báo lỗi nếu có sub nhưng tất cả đều bị xóa?

    return { isValid: allErrors.length === 0, errors: allErrors };
  }

  private buildUnitKeySetString(units: ReferenceUnit[]): string {
    if (!units || units.length === 0) return '';
    return units
      .filter((u) => u.type !== 'DOCUMENT')
      .map((u) => `${u.type}:${u.id}`)
      .sort()
      .join(',');
  }

  private validateCreateForm(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate document pair
    const docValidation = this.validateDocumentPair(
      this.selectedDocumentId,
      this.createForm.targetDoc?.id ?? null,
    );
    if (!docValidation.isValid && docValidation.error) {
      errors.push(docValidation.error);
    }

    // Nếu đã tồn tại main relationship, không cần validate main relationship type
    if (!this.existingMainRelationship) {
      const typeValidation = this.validateRelationshipType(
        this.createForm.mainRelationshipType,
      );
      if (!typeValidation.isValid && typeValidation.error) {
        errors.push(typeValidation.error);
      }
    }

    // Validate effective date
    const dateValidation = this.validateEffectiveDate(
      this.createForm.effectiveDate,
    );
    if (!dateValidation.isValid && dateValidation.error) {
      errors.push(dateValidation.error);
    }

    // Validate sub relationships
    const subValidation = this.validateSubRelationships(
      this.createForm.subRelationships,
    );
    errors.push(...subValidation.errors);

    return { isValid: errors.length === 0, errors };
  }

  private validateEditForm(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate relationship type (optional for edit)
    if (this.editForm.relationshipType) {
      const typeValidation = this.validateRelationshipType(
        this.editForm.relationshipType,
      );
      if (!typeValidation.isValid && typeValidation.error) {
        errors.push(typeValidation.error);
      }
    }

    // Validate effective date
    const dateValidation = this.validateEffectiveDate(
      this.editForm.effectiveDate,
    );
    if (!dateValidation.isValid && dateValidation.error) {
      errors.push(dateValidation.error);
    }

    // Validate sub relationships
    const subValidation = this.validateSubRelationships(
      this.editForm.subRelationships,
    );
    errors.push(...subValidation.errors);

    return { isValid: errors.length === 0, errors };
  }

  private validateCreateSubRequest(
    sub: SubRelationshipForm,
    index: number,
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    const sourceEmpty = !sub.sourceUnits || sub.sourceUnits.length === 0;
    const targetEmpty = !sub.targetUnits || sub.targetUnits.length === 0;

    // [2] Không được để cả sourceUnits lẫn targetUnits đều rỗng
    if (sourceEmpty && targetEmpty) {
      errors.push(
        `Quan hệ chi tiết #${index + 1}: Phải có ít nhất một bên (nguồn hoặc đích) chứa thành phần cụ thể`,
      );
    }

    // Validate source units
    if (!sourceEmpty) {
      const sourceErrors = this.validateReferenceUnits(
        sub.sourceUnits,
        'source',
        false,
      );
      errors.push(...sourceErrors);
    }

    // Validate target units
    if (!targetEmpty) {
      const targetErrors = this.validateReferenceUnits(
        sub.targetUnits,
        'target',
        false,
      );
      errors.push(...targetErrors);
    }

    return { isValid: errors.length === 0, errors };
  }

  private validateUpdateSubRequest(
    sub: SubRelationshipForm,
    index: number,
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate source units if provided (not empty)
    if (sub.sourceUnits && sub.sourceUnits.length > 0) {
      const sourceErrors = this.validateReferenceUnits(
        sub.sourceUnits,
        'source',
        true,
      );
      errors.push(...sourceErrors);
    }

    // Validate target units if provided
    if (sub.targetUnits && sub.targetUnits.length > 0) {
      const targetErrors = this.validateReferenceUnits(
        sub.targetUnits,
        'target',
        true,
      );
      errors.push(...targetErrors);
    }

    return { isValid: errors.length === 0, errors };
  }

  // ==================== EXISTING METHODS (with validation added) ====================

  private buildDocumentDropdown(): void {
    this.documentDropdownItems = this.allDocuments.map((doc) => ({
      label: `${doc.documentCode || 'N/A'} - ${doc.title || 'Không có tiêu đề'}`,
      value: doc.id.toString(),
    }));
  }

  getSelectedDocumentLabel(): string | null {
    return this.selectedDocumentCode && this.selectedDocumentTitle
      ? `${this.selectedDocumentCode} - ${this.selectedDocumentTitle}`
      : null;
  }

  getTypeLabel(value: string): string {
    return RELATIONSHIP_TYPES.find((t) => t.value === value)?.label ?? value;
  }

  getTypeBgClass(value: string): string {
    return (
      RELATIONSHIP_TYPES.find((t) => t.value === value)?.bgClass ??
      'bg-gray-50 text-gray-700 border-gray-200'
    );
  }

  getTypeDotClass(value: string): string {
    return (
      RELATIONSHIP_TYPES.find((t) => t.value === value)?.dotClass ??
      'bg-gray-400'
    );
  }

  getUnitDisplay(unit: ReferenceUnit): string {
    const typeMap: Record<string, string> = {
      DOCUMENT: 'Văn bản',
      CHAPTER: 'Chương',
      SECTION: 'Mục',
      ARTICLE: 'Điều',
      CLAUSE: unit.isPoint ? 'Điểm' : 'Khoản',
    };
    return `${typeMap[unit.type] || unit.type} ${unit.number}`;
  }

  getShortDisplay(unit: ReferenceUnit): string {
    if (unit.type === 'DOCUMENT') return unit.number;
    if (unit.type === 'ARTICLE') return `Đ${unit.number}`;
    if (unit.type === 'CLAUSE') {
      return unit.isPoint ? `Điểm ${unit.number}` : `K${unit.number}`;
    }
    if (unit.type === 'CHAPTER') return `C${unit.number}`;
    if (unit.type === 'SECTION') return `M${unit.number}`;
    return unit.number;
  }

  trackByRelId(_: number, item: RelationshipInfo): number {
    return item.id;
  }

  trackBySubIdx(_: number, item: SubRelationshipForm): number {
    return item.id ?? Math.random();
  }

  getRelationshipTypeValue(labelOrValue: string | null): string | null {
    if (!labelOrValue) return null;
    const enumValues = Object.values(DocumentRelationshipType);
    if (enumValues.includes(labelOrValue as DocumentRelationshipType))
      return labelOrValue;
    const found = RELATIONSHIP_TYPES.find((t) => t.label === labelOrValue);
    return found ? found.value : null;
  }

  setActiveDropdown(id: string): void {
    this.activeDropdownId = this.activeDropdownId === id ? null : id;
  }

  isDropdownOpen(id: string): boolean {
    return this.activeDropdownId === id;
  }

  closeAllDropdowns(): void {
    this.activeDropdownId = null;
  }

  onDocumentSelect(item: DropdownItem): void {
    const doc = this.allDocuments.find((d) => d.id.toString() === item.value);
    if (doc) {
      this.store.dispatch(
        DocumentRelationshipActions.selectDocument({ document: doc }),
      );
      this.store.dispatch(
        DocumentRelationshipActions.loadRelationships({ documentId: doc.id }),
      );
    }
  }

  refreshRelationships(): void {
    if (this.selectedDocumentId) {
      this.store.dispatch(
        DocumentRelationshipActions.loadRelationships({
          documentId: this.selectedDocumentId,
        }),
      );
    }
  }

  getAvailableTargetDocuments(): DropdownItem[] {
    const usedIds = new Set<number>([this.selectedDocumentId ?? -1]);
    let children: RelationshipInfo[] = [];
    let parents: RelationshipInfo[] = [];
    this.children$.pipe(first()).subscribe((c: any) => {
      if (c) children = c;
    });
    this.parents$.pipe(first()).subscribe((p: any) => {
      if (p) parents = p;
    });
    children.forEach((c) => usedIds.add(c.relatedDocument.id));
    parents.forEach((p) => usedIds.add(p.relatedDocument.id));
    return this.allDocuments
      .filter((d) => !usedIds.has(d.id))
      .map((doc) => ({
        label: `${doc.documentCode || 'N/A'} - ${doc.title}`,
        value: JSON.stringify(doc),
      }));
  }

  getChapterItems(chapters: Chapter[]): DropdownItem[] {
    return chapters.map((c) => ({
      label: `Chương ${c.chapterNumber} - ${c.title}`,
      value: JSON.stringify(c),
    }));
  }

  getSectionItems(sections: Section[]): DropdownItem[] {
    return sections.map((s) => ({
      label: `Mục ${s.sectionNumber} - ${s.title}`,
      value: JSON.stringify(s),
    }));
  }

  getArticleItems(articles: Article[]): DropdownItem[] {
    return articles.map((a) => ({
      label: `Điều ${a.articleNumber} - ${a.title}`,
      value: JSON.stringify(a),
    }));
  }

  getClauseItems(clauses: Clause[]): DropdownItem[] {
    const khoans = clauses.filter((c) => !c.clauseNumber.includes('.'));
    const diems = clauses.filter((c) => c.clauseNumber.includes('.'));
    return [
      ...khoans.map((c) => ({
        label: `Khoản ${c.clauseNumber}`,
        value: JSON.stringify({ ...c, isPoint: false }),
      })),
      ...diems.map((c) => ({
        label: `Điểm ${c.clauseNumber}`,
        value: JSON.stringify({ ...c, isPoint: true }),
      })),
    ];
  }

  openCreateModal(): void {
    if (!this.selectedDocumentObj) {
      this.toast.warning('Vui lòng chọn văn bản nguồn trước');
      return;
    }
    this.createForm = {
      targetDoc: null,
      mainRelationshipType: null,
      effectiveDate: new Date().toISOString().split('T')[0],
      note: '',
      subRelationships: [],
    };
    this.existingMainRelationship = null;
    this.activeDropdownId = null;
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.activeDropdownId = null;
  }

  async onTargetDocumentSelect(item: DropdownItem): Promise<void> {
    this.createForm.targetDoc = JSON.parse(item.value);
    this.createForm.subRelationships = [];
    if (this.createForm.targetDoc) {
      await this.checkExistingRelationship(this.createForm.targetDoc.id);
    }
  }

  private async checkExistingRelationship(targetDocId: number): Promise<void> {
    let childrenList: RelationshipInfo[] = [];
    let parentsList: RelationshipInfo[] = [];
    this.children$.pipe(first()).subscribe((c: any) => {
      childrenList = c || [];
    });
    this.parents$.pipe(first()).subscribe((p: any) => {
      parentsList = p || [];
    });
    const found =
      childrenList.find((c) => c.relatedDocument.id === targetDocId) ||
      parentsList.find((p) => p.relatedDocument.id === targetDocId);
    if (found) {
      this.existingMainRelationship = found;
      this.createForm.mainRelationshipType =
        this.getRelationshipTypeValue(found.relationshipType) ??
        found.relationshipType;
      this.createForm.effectiveDate =
        found.effectiveDate || new Date().toISOString().split('T')[0];
      this.createForm.note = found.note || '';
      await this.loadExistingSubs(found.id, 'create');
      this.toast.info(
        'Đã tồn tại quan hệ chính. Bạn có thể thêm quan hệ chi tiết.',
      );
    }
  }

  private async loadExistingSubs(
    mainId: number,
    modalType: 'create' | 'edit',
  ): Promise<void> {
    try {
      const res = await this.relationshipSvc
        .getSubRelationships(mainId)
        .toPromise();
      const rawData: SubRelationshipResponse[] = res?.data || [];
      const filteredData = mergeAndFilterSubRelationships(rawData);
      const subRelationships: SubRelationshipForm[] = [];

      for (const sub of filteredData) {
        const form = createEmptySubForm();
        form.id = sub.id;
        form.groupId = sub.groupId;
        form.originalSourceUnits = JSON.parse(JSON.stringify(sub.sourceUnits));
        form.originalTargetUnits = JSON.parse(JSON.stringify(sub.targetUnits));
        form.sourceUnits = JSON.parse(JSON.stringify(sub.sourceUnits));
        form.targetUnits = JSON.parse(JSON.stringify(sub.targetUnits));
        form.isNew = false;
        form.isDeleted = false;

        if (modalType === 'create') {
          await this.restoreSourceFromUnits(form);
          await this.restoreTargetFromUnits(form);
        } else {
          await this.restoreSourceForEdit(form);
          const targetDoc = this.editForm.targetDoc;
          if (targetDoc) {
            await this.restoreTargetForEdit(form, targetDoc);
          }
        }
        this.detectSelectionMode(form);
        subRelationships.push(form);
      }

      if (modalType === 'create') {
        this.createForm.subRelationships = subRelationships;
      } else {
        this.editForm.subRelationships = subRelationships;
      }
    } catch (error) {
      console.error('Lỗi load subs:', error);
      if (modalType === 'create') {
        this.createForm.subRelationships = [];
      } else {
        this.editForm.subRelationships = [];
      }
    }
  }

  getSubRelationDisplay(sub: SubRelationshipForm): string {
    const sourceLeaf = [...sub.sourceUnits]
      .reverse()
      .find((u) => u.type !== 'DOCUMENT');
    const targetLeaf = [...sub.targetUnits]
      .reverse()
      .find((u) => u.type !== 'DOCUMENT');
    const src = sourceLeaf
      ? this.getUnitDisplay(sourceLeaf)
      : sub.sourceUnits[0]?.number || '?';
    const tgt = targetLeaf
      ? this.getUnitDisplay(targetLeaf)
      : sub.targetUnits[0]?.number || '?';
    return `${src} → ${tgt}`;
  }

  getGroupedUnits(units: ReferenceUnit[]): ReferenceUnit[][] {
    const docUnits = units.filter((u) => u.type === 'DOCUMENT');
    const nonDocUnits = units.filter((u) => u.type !== 'DOCUMENT');

    const groups: ReferenceUnit[][] = docUnits.map((u) => [u]);

    if (nonDocUnits.length > 0) {
      groups.push(nonDocUnits);
    }

    return groups;
  }

  getGroupedUnitDisplay(group: ReferenceUnit[]): string {
    return group.map((u) => this.getUnitDisplay(u)).join(' ');
  }

  isDocumentUnit(group: ReferenceUnit[]): boolean {
    return group.length === 1 && group[0].type === 'DOCUMENT';
  }

  removeTargetUnitGroup(
    subIdx: number,
    group: ReferenceUnit[],
    modalType: 'create' | 'edit' = 'create',
  ): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[subIdx];

    const idsToRemove = new Set(group.map((u) => `${u.type}_${u.id}`));
    sub.targetUnits = sub.targetUnits.filter(
      (u) => !idsToRemove.has(`${u.type}_${u.id}`),
    );

    const hasArticle = group.some((u) => u.type === 'ARTICLE');
    const hasClause = group.some((u) => u.type === 'CLAUSE');
    const hasChapter = group.some((u) => u.type === 'CHAPTER');
    const hasSection = group.some((u) => u.type === 'SECTION');

    if (hasChapter) {
      sub.targetChapter = null;
      sub.targetSection = null;
      sub.targetArticle = null;
      sub.targetClause = null;
      sub.targetSelectionMode = null;
    } else if (hasSection) {
      sub.targetSection = null;
      sub.targetArticle = null;
      sub.targetClause = null;
    } else if (hasArticle) {
      sub.targetArticle = null;
      sub.targetClause = null;
      sub.targetSelectionMode = null;
    } else if (hasClause) {
      sub.targetClause = null;
    }

    // Clear validation errors after change
    sub.validationErrors = [];
  }

  private detectSelectionMode(form: SubRelationshipForm): void {
    const sourceNonDoc = form.sourceUnits.filter((u) => u.type !== 'DOCUMENT');
    const targetNonDoc = form.targetUnits.filter((u) => u.type !== 'DOCUMENT');

    if (sourceNonDoc.length === 1 && sourceNonDoc[0].type === 'ARTICLE') {
      form.sourceSelectionMode = 'quick';
    } else if (sourceNonDoc.length > 0) {
      form.sourceSelectionMode = 'structure';
    } else {
      form.sourceSelectionMode = null;
    }

    if (targetNonDoc.length === 1 && targetNonDoc[0].type === 'ARTICLE') {
      form.targetSelectionMode = 'quick';
    } else if (targetNonDoc.length > 0) {
      form.targetSelectionMode = 'structure';
    } else {
      form.targetSelectionMode = null;
    }
  }

  private async restoreSourceFromUnits(
    form: SubRelationshipForm,
  ): Promise<void> {
    const units = this.getNonDocumentUnits(form.sourceUnits);

    const sortedUnits = [...units].sort((a, b) => {
      const order = { CHAPTER: 1, SECTION: 2, ARTICLE: 3, CLAUSE: 4 };
      return (
        (order[a.type as keyof typeof order] || 5) -
        (order[b.type as keyof typeof order] || 5)
      );
    });

    const chapterUnit = sortedUnits.find((u) => u.type === 'CHAPTER');
    const sectionUnit = sortedUnits.find((u) => u.type === 'SECTION');
    const articleUnit = sortedUnits.find((u) => u.type === 'ARTICLE');
    const clauseUnit = sortedUnits.find((u) => u.type === 'CLAUSE');

    if (chapterUnit) {
      form.sourceChapter = {
        id: chapterUnit.id,
        chapterNumber: parseInt(chapterUnit.number),
        title: chapterUnit.title,
        summary: '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Chapter;
      try {
        const res = await this.unitSvc
          .getSections(
            this.selectedDocumentObj!.title,
            parseInt(chapterUnit.number),
          )
          .toPromise();
        form.sourceSections = res?.data || [];
      } catch {
        form.sourceSections = [];
      }
    }

    if (sectionUnit) {
      form.sourceSection = {
        id: sectionUnit.id,
        sectionNumber: parseInt(sectionUnit.number),
        title: sectionUnit.title,
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Section;
    }

    if (articleUnit || clauseUnit) {
      let articleData = articleUnit;

      if (!articleData && clauseUnit) {
        try {
          const clausesRes = await this.unitSvc
            .getClauses(
              this.selectedDocumentObj!.title,
              form.sourceChapter?.chapterNumber,
              form.sourceSection?.sectionNumber,
              undefined,
            )
            .toPromise();
          const allClauses = clausesRes?.data || [];
          const foundClause = allClauses.find((c) => c.id === clauseUnit.id);
          if (foundClause && foundClause.articleId) {
            const articlesRes = await this.unitSvc
              .getArticlesByDocument(this.selectedDocumentObj!.title)
              .toPromise();
            const foundArticle = articlesRes?.data?.find(
              (a) => a.id === foundClause.articleId,
            );
            if (foundArticle) {
              articleData = {
                type: 'ARTICLE',
                id: foundArticle.id,
                number: foundArticle.articleNumber.toString(),
                title: foundArticle.title,
              } as ReferenceUnit;
            }
          }
        } catch (e) {
          console.error('Error fetching article for clause:', e);
        }
      }

      if (articleData) {
        form.sourceArticle = {
          id: articleData.id,
          articleNumber: parseInt(articleData.number),
          title: articleData.title,
          content: '',
          orderIndex: 0,
          effectiveFrom: '',
          effectiveTo: '',
        } as Article;

        try {
          const res = await this.unitSvc
            .getClauses(
              this.selectedDocumentObj!.title,
              form.sourceChapter?.chapterNumber,
              form.sourceSection?.sectionNumber,
              parseInt(articleData.number),
            )
            .toPromise();
          form.sourceClauses = res?.data || [];
        } catch {
          form.sourceClauses = [];
        }
      }
    }

    if (clauseUnit) {
      form.sourceClause = {
        id: clauseUnit.id,
        clauseNumber: clauseUnit.number,
        content: clauseUnit.title || '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
        isPoint: clauseUnit.isPoint || clauseUnit.number.includes('.'),
      } as Clause;
    }

    await this.loadSourceChapters(form);
    await this.loadSourceArticlesByDocument(form);

    if (
      clauseUnit &&
      form.sourceArticle &&
      !form.sourceUnits.some(
        (u) => u.type === 'ARTICLE' && u.id === form.sourceArticle!.id,
      )
    ) {
      const articleUnitRef: ReferenceUnit = {
        type: 'ARTICLE',
        id: form.sourceArticle.id,
        number: form.sourceArticle.articleNumber.toString(),
        title: form.sourceArticle.title,
      };
      const docIndex = form.sourceUnits.findIndex((u) => u.type === 'DOCUMENT');
      if (docIndex !== -1) {
        form.sourceUnits.splice(docIndex + 1, 0, articleUnitRef);
      } else {
        form.sourceUnits.unshift(articleUnitRef);
      }
    }
  }

  private async restoreTargetFromUnits(
    form: SubRelationshipForm,
  ): Promise<void> {
    if (!this.createForm.targetDoc) return;

    const units = this.getNonDocumentUnits(form.targetUnits);

    const sortedUnits = [...units].sort((a, b) => {
      const order = { CHAPTER: 1, SECTION: 2, ARTICLE: 3, CLAUSE: 4 };
      return (
        (order[a.type as keyof typeof order] || 5) -
        (order[b.type as keyof typeof order] || 5)
      );
    });

    const chapterUnit = sortedUnits.find((u) => u.type === 'CHAPTER');
    const sectionUnit = sortedUnits.find((u) => u.type === 'SECTION');
    const articleUnit = sortedUnits.find((u) => u.type === 'ARTICLE');
    const clauseUnit = sortedUnits.find((u) => u.type === 'CLAUSE');

    if (chapterUnit) {
      form.targetChapter = {
        id: chapterUnit.id,
        chapterNumber: parseInt(chapterUnit.number),
        title: chapterUnit.title,
        summary: '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Chapter;
      try {
        const res = await this.unitSvc
          .getSections(
            this.createForm.targetDoc.title,
            parseInt(chapterUnit.number),
          )
          .toPromise();
        form.targetSections = res?.data || [];
      } catch {
        form.targetSections = [];
      }
    }

    if (sectionUnit) {
      form.targetSection = {
        id: sectionUnit.id,
        sectionNumber: parseInt(sectionUnit.number),
        title: sectionUnit.title,
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Section;
    }

    if (articleUnit || clauseUnit) {
      let articleData = articleUnit;

      if (!articleData && clauseUnit) {
        try {
          const clausesRes = await this.unitSvc
            .getClauses(
              this.createForm.targetDoc.title,
              form.targetChapter?.chapterNumber,
              form.targetSection?.sectionNumber,
              undefined,
            )
            .toPromise();
          const allClauses = clausesRes?.data || [];
          const foundClause = allClauses.find((c) => c.id === clauseUnit.id);
          if (foundClause && foundClause.articleId) {
            const articlesRes = await this.unitSvc
              .getArticlesByDocument(this.createForm.targetDoc.title)
              .toPromise();
            const foundArticle = articlesRes?.data?.find(
              (a) => a.id === foundClause.articleId,
            );
            if (foundArticle) {
              articleData = {
                type: 'ARTICLE',
                id: foundArticle.id,
                number: foundArticle.articleNumber.toString(),
                title: foundArticle.title,
              } as ReferenceUnit;
            }
          }
        } catch (e) {
          console.error('Error fetching article for clause:', e);
        }
      }

      if (articleData) {
        form.targetArticle = {
          id: articleData.id,
          articleNumber: parseInt(articleData.number),
          title: articleData.title,
          content: '',
          orderIndex: 0,
          effectiveFrom: '',
          effectiveTo: '',
        } as Article;

        try {
          const res = await this.unitSvc
            .getClauses(
              this.createForm.targetDoc.title,
              form.targetChapter?.chapterNumber,
              form.targetSection?.sectionNumber,
              parseInt(articleData.number),
            )
            .toPromise();
          form.targetClauses = res?.data || [];
        } catch {
          form.targetClauses = [];
        }
      }
    }

    if (clauseUnit) {
      form.targetClause = {
        id: clauseUnit.id,
        clauseNumber: clauseUnit.number,
        content: clauseUnit.title || '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
        isPoint: clauseUnit.isPoint || clauseUnit.number.includes('.'),
      } as Clause;
    }

    await this.loadTargetChapters(form);
    await this.loadTargetArticlesByDocument(form);

    if (
      clauseUnit &&
      form.targetArticle &&
      !form.targetUnits.some(
        (u) => u.type === 'ARTICLE' && u.id === form.targetArticle!.id,
      )
    ) {
      const articleUnitRef: ReferenceUnit = {
        type: 'ARTICLE',
        id: form.targetArticle.id,
        number: form.targetArticle.articleNumber.toString(),
        title: form.targetArticle.title,
      };
      const docIndex = form.targetUnits.findIndex((u) => u.type === 'DOCUMENT');
      if (docIndex !== -1) {
        form.targetUnits.splice(docIndex + 1, 0, articleUnitRef);
      } else {
        form.targetUnits.unshift(articleUnitRef);
      }
    }
  }

  get isMainLocked(): boolean {
    return this.existingMainRelationship !== null;
  }

  onMainTypeSelect(item: DropdownItem): void {
    if (!this.isMainLocked) this.createForm.mainRelationshipType = item.value;
  }

  addSubRelation(): void {
    if (!this.createForm.targetDoc) {
      this.toast.warning('Vui lòng chọn văn bản đích trước');
      return;
    }
    const newSub = createEmptySubForm();
    this.createForm.subRelationships.push(newSub);
    const idx = this.createForm.subRelationships.length - 1;
    this.buildSourcePath(idx, 'create');
    this.buildTargetPath(idx, 'create');
    this.loadSourceChapters(newSub);
    this.loadSourceArticlesByDocument(newSub);
    this.loadTargetChapters(newSub);
    this.loadTargetArticlesByDocument(newSub);

    setTimeout(() => {
      this.subRelationshipEnd?.nativeElement?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    }, 50);
  }

  removeSubRelation(idx: number): void {
    const sub = this.createForm.subRelationships[idx];
    if (sub.id && !sub.isNew) sub.isDeleted = true;
    this.createForm.subRelationships.splice(idx, 1);
  }

  async loadSourceChapters(sub: SubRelationshipForm): Promise<void> {
    if (!this.selectedDocumentObj) return;
    sub.sourceChaptersLoading = true;
    try {
      const res = await this.unitSvc
        .getChapters(this.selectedDocumentObj.title)
        .toPromise();
      sub.sourceChapters = res?.data || [];
    } catch {
      sub.sourceChapters = [];
    } finally {
      sub.sourceChaptersLoading = false;
    }
  }

  async loadSourceArticlesByDocument(sub: SubRelationshipForm): Promise<void> {
    if (!this.selectedDocumentObj) return;
    sub.sourceArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticlesByDocument(this.selectedDocumentObj.title)
        .toPromise();
      sub.sourceArticles = res?.data || [];
    } catch {
      sub.sourceArticles = [];
    } finally {
      sub.sourceArticlesLoading = false;
    }
  }

  async onSelectSourceChapter(item: DropdownItem, idx: number): Promise<void> {
    const chapter: Chapter = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.sourceChapter = chapter;
    sub.sourceSection = null;
    sub.sourceArticle = null;
    sub.sourceClause = null;
    sub.sourceSelectionMode = 'structure';
    sub.sourceSectionsLoading = true;
    try {
      const res = await this.unitSvc
        .getSections(this.selectedDocumentObj!.title, chapter.chapterNumber)
        .toPromise();
      sub.sourceSections = res?.data || [];
    } catch {
      sub.sourceSections = [];
    } finally {
      sub.sourceSectionsLoading = false;
    }
    sub.sourceArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          this.selectedDocumentObj!.title,
          chapter.chapterNumber,
          undefined,
        )
        .toPromise();
      sub.sourceArticles = res?.data || [];
    } catch {
      sub.sourceArticles = [];
    } finally {
      sub.sourceArticlesLoading = false;
    }
    this.buildSourcePath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onSelectSourceSection(item: DropdownItem, idx: number): Promise<void> {
    const section: Section = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.sourceSection = section;
    sub.sourceArticle = null;
    sub.sourceClause = null;
    sub.sourceArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          this.selectedDocumentObj!.title,
          sub.sourceChapter?.chapterNumber,
          section.sectionNumber,
        )
        .toPromise();
      sub.sourceArticles = res?.data || [];
    } catch {
      sub.sourceArticles = [];
    } finally {
      sub.sourceArticlesLoading = false;
    }
    this.buildSourcePath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onSelectSourceArticle(item: DropdownItem, idx: number): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.sourceArticle = article;
    sub.sourceClause = null;
    sub.sourceClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          this.selectedDocumentObj!.title,
          sub.sourceChapter?.chapterNumber,
          sub.sourceSection?.sectionNumber,
          article.articleNumber,
        )
        .toPromise();
      sub.sourceClauses = res?.data || [];
    } catch {
      sub.sourceClauses = [];
    } finally {
      sub.sourceClausesLoading = false;
    }
    this.buildSourcePath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  onSelectSourceClause(item: DropdownItem, idx: number): void {
    this.createForm.subRelationships[idx].sourceClause = JSON.parse(item.value);
    this.buildSourcePath(idx, 'create');
    this.closeAllDropdowns();
    this.createForm.subRelationships[idx].validationErrors = [];
  }

  async onSelectSourceArticleShortcut(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.sourceArticle = article;
    sub.sourceChapter = null;
    sub.sourceSection = null;
    sub.sourceClause = null;
    sub.sourceSelectionMode = 'quick';
    sub.sourceClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          this.selectedDocumentObj!.title,
          undefined,
          undefined,
          article.articleNumber,
        )
        .toPromise();
      sub.sourceClauses = res?.data || [];
    } catch {
      sub.sourceClauses = [];
    } finally {
      sub.sourceClausesLoading = false;
    }
    this.buildSourcePath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async loadTargetChapters(sub: SubRelationshipForm): Promise<void> {
    if (!this.createForm.targetDoc) return;
    sub.targetChaptersLoading = true;
    try {
      const res = await this.unitSvc
        .getChapters(this.createForm.targetDoc.title)
        .toPromise();
      sub.targetChapters = res?.data || [];
    } catch {
      sub.targetChapters = [];
    } finally {
      sub.targetChaptersLoading = false;
    }
  }

  async loadTargetArticlesByDocument(sub: SubRelationshipForm): Promise<void> {
    if (!this.createForm.targetDoc) return;
    sub.targetArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticlesByDocument(this.createForm.targetDoc.title)
        .toPromise();
      sub.targetArticles = res?.data || [];
    } catch {
      sub.targetArticles = [];
    } finally {
      sub.targetArticlesLoading = false;
    }
  }

  async onSelectTargetChapter(item: DropdownItem, idx: number): Promise<void> {
    const chapter: Chapter = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.targetChapter = chapter;
    sub.targetSection = null;
    sub.targetArticle = null;
    sub.targetClause = null;
    sub.targetSelectionMode = 'structure';
    sub.targetSectionsLoading = true;
    try {
      const res = await this.unitSvc
        .getSections(this.createForm.targetDoc!.title, chapter.chapterNumber)
        .toPromise();
      sub.targetSections = res?.data || [];
    } catch {
      sub.targetSections = [];
    } finally {
      sub.targetSectionsLoading = false;
    }
    sub.targetArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          this.createForm.targetDoc!.title,
          chapter.chapterNumber,
          undefined,
        )
        .toPromise();
      sub.targetArticles = res?.data || [];
    } catch {
      sub.targetArticles = [];
    } finally {
      sub.targetArticlesLoading = false;
    }
    this.buildTargetPath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onSelectTargetSection(item: DropdownItem, idx: number): Promise<void> {
    const section: Section = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.targetSection = section;
    sub.targetArticle = null;
    sub.targetClause = null;
    sub.targetArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          this.createForm.targetDoc!.title,
          sub.targetChapter?.chapterNumber,
          section.sectionNumber,
        )
        .toPromise();
      sub.targetArticles = res?.data || [];
    } catch {
      sub.targetArticles = [];
    } finally {
      sub.targetArticlesLoading = false;
    }
    this.buildTargetPath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onSelectTargetArticle(item: DropdownItem, idx: number): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.targetArticle = article;
    sub.targetClause = null;
    sub.targetClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          this.createForm.targetDoc!.title,
          sub.targetChapter?.chapterNumber,
          sub.targetSection?.sectionNumber,
          article.articleNumber,
        )
        .toPromise();
      sub.targetClauses = res?.data || [];
    } catch {
      sub.targetClauses = [];
    } finally {
      sub.targetClausesLoading = false;
    }
    this.buildTargetPath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  onSelectTargetClause(item: DropdownItem, idx: number): void {
    this.createForm.subRelationships[idx].targetClause = JSON.parse(item.value);
    this.buildTargetPath(idx, 'create');
    this.closeAllDropdowns();
    this.createForm.subRelationships[idx].validationErrors = [];
  }

  async onSelectTargetArticleShortcut(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.createForm.subRelationships[idx];
    sub.targetArticle = article;
    sub.targetChapter = null;
    sub.targetSection = null;
    sub.targetClause = null;
    sub.targetSelectionMode = 'quick';
    sub.targetClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          this.createForm.targetDoc!.title,
          undefined,
          undefined,
          article.articleNumber,
        )
        .toPromise();
      sub.targetClauses = res?.data || [];
    } catch {
      sub.targetClauses = [];
    } finally {
      sub.targetClausesLoading = false;
    }
    this.buildTargetPath(idx, 'create');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  private buildSourcePath(idx: number, modalType: 'create' | 'edit'): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[idx];
    const path: ReferenceUnit[] = [];

    if (this.selectedDocumentObj) {
      path.push({
        type: 'DOCUMENT',
        id: this.selectedDocumentObj.id,
        number: this.selectedDocumentObj.documentCode || '',
        title: this.selectedDocumentObj.title,
      });
    }
    if (sub.sourceChapter) {
      path.push({
        type: 'CHAPTER',
        id: sub.sourceChapter.id,
        number: `${sub.sourceChapter.chapterNumber}`,
        title: sub.sourceChapter.title,
      });
    }
    if (sub.sourceSection) {
      path.push({
        type: 'SECTION',
        id: sub.sourceSection.id,
        number: `${sub.sourceSection.sectionNumber}`,
        title: sub.sourceSection.title,
      });
    }
    if (sub.sourceArticle) {
      path.push({
        type: 'ARTICLE',
        id: sub.sourceArticle.id,
        number: `${sub.sourceArticle.articleNumber}`,
        title: sub.sourceArticle.title,
      });
    }
    if (sub.sourceClause) {
      path.push({
        type: 'CLAUSE',
        id: sub.sourceClause.id,
        number: sub.sourceClause.clauseNumber,
        title: sub.sourceClause.content || '',
        isPoint:
          sub.sourceClause.isPoint ||
          sub.sourceClause.clauseNumber.includes('.'),
      });
    }
    sub.sourceUnits = path;
  }

  private buildTargetPath(idx: number, modalType: 'create' | 'edit'): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[idx];
    const targetDoc =
      modalType === 'create'
        ? this.createForm.targetDoc
        : this.editForm.targetDoc;
    const path: ReferenceUnit[] = [];

    if (targetDoc) {
      path.push({
        type: 'DOCUMENT',
        id: targetDoc.id,
        number: targetDoc.documentCode || '',
        title: targetDoc.title,
      });
    }
    if (sub.targetChapter) {
      path.push({
        type: 'CHAPTER',
        id: sub.targetChapter.id,
        number: `${sub.targetChapter.chapterNumber}`,
        title: sub.targetChapter.title,
      });
    }
    if (sub.targetSection) {
      path.push({
        type: 'SECTION',
        id: sub.targetSection.id,
        number: `${sub.targetSection.sectionNumber}`,
        title: sub.targetSection.title,
      });
    }
    if (sub.targetArticle) {
      path.push({
        type: 'ARTICLE',
        id: sub.targetArticle.id,
        number: `${sub.targetArticle.articleNumber}`,
        title: sub.targetArticle.title,
      });
    }
    if (sub.targetClause) {
      path.push({
        type: 'CLAUSE',
        id: sub.targetClause.id,
        number: sub.targetClause.clauseNumber,
        title: sub.targetClause.content || '',
        isPoint:
          sub.targetClause.isPoint ||
          sub.targetClause.clauseNumber.includes('.'),
      });
    }
    sub.targetUnits = path;
  }

  removeSourceUnit(
    subIdx: number,
    unitIdx: number,
    modalType: 'create' | 'edit' = 'create',
  ): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[subIdx];
    const removed = sub.sourceUnits[unitIdx];
    sub.sourceUnits.splice(unitIdx, 1);
    if (removed.type === 'CHAPTER') {
      sub.sourceChapter = null;
      sub.sourceSection = null;
      sub.sourceArticle = null;
      sub.sourceClause = null;
      sub.sourceSelectionMode = null;
    } else if (removed.type === 'SECTION') {
      sub.sourceSection = null;
      sub.sourceArticle = null;
      sub.sourceClause = null;
    } else if (removed.type === 'ARTICLE') {
      sub.sourceArticle = null;
      sub.sourceClause = null;
      sub.sourceSelectionMode = null;
    } else if (removed.type === 'CLAUSE') {
      sub.sourceClause = null;
    }
    sub.validationErrors = [];
  }

  removeTargetUnit(
    subIdx: number,
    unitIdx: number,
    modalType: 'create' | 'edit' = 'create',
  ): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[subIdx];
    const removed = sub.targetUnits[unitIdx];
    sub.targetUnits.splice(unitIdx, 1);
    if (removed.type === 'CHAPTER') {
      sub.targetChapter = null;
      sub.targetSection = null;
      sub.targetArticle = null;
      sub.targetClause = null;
      sub.targetSelectionMode = null;
    } else if (removed.type === 'SECTION') {
      sub.targetSection = null;
      sub.targetArticle = null;
      sub.targetClause = null;
    } else if (removed.type === 'ARTICLE') {
      sub.targetArticle = null;
      sub.targetClause = null;
      sub.targetSelectionMode = null;
    } else if (removed.type === 'CLAUSE') {
      sub.targetClause = null;
    }
    sub.validationErrors = [];
  }

  resetSourceSelector(
    idx: number,
    modalType: 'create' | 'edit' = 'create',
  ): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[idx];
    sub.sourceChapter = null;
    sub.sourceSection = null;
    sub.sourceArticle = null;
    sub.sourceClause = null;
    sub.sourceSelectionMode = null;
    sub.sourceUnits = sub.sourceUnits.filter((u) => u.type === 'DOCUMENT');
    this.loadSourceChapters(sub);
    this.loadSourceArticlesByDocument(sub);
    sub.validationErrors = [];
  }

  resetTargetSelector(
    idx: number,
    modalType: 'create' | 'edit' = 'create',
  ): void {
    const subs =
      modalType === 'create'
        ? this.createForm.subRelationships
        : this.editForm.subRelationships;
    const sub = subs[idx];
    sub.targetChapter = null;
    sub.targetSection = null;
    sub.targetArticle = null;
    sub.targetClause = null;
    sub.targetSelectionMode = null;
    sub.targetUnits = sub.targetUnits.filter((u) => u.type === 'DOCUMENT');
    if (modalType === 'create') {
      this.loadTargetChapters(sub);
      this.loadTargetArticlesByDocument(sub);
    } else {
      this.loadTargetChaptersForEdit(sub);
      this.loadTargetArticlesByDocumentForEdit(sub);
    }
    sub.validationErrors = [];
  }

  async submitCreate(): Promise<void> {
    // Validate form before submission
    const validation = this.validateCreateForm();
    if (!validation.isValid) {
      validation.errors.forEach((error) => this.toast.error(error));
      return;
    }

    if (!this.selectedDocumentId) {
      this.toast.warning('Vui lòng chọn văn bản nguồn');
      return;
    }
    if (!this.createForm.targetDoc) {
      this.toast.warning('Vui lòng chọn văn bản đích');
      return;
    }

    if (this.existingMainRelationship) {
      await this.saveOnlySubs();
      this.closeCreateModal();
      this.refreshRelationships();
      return;
    }

    if (!this.createForm.mainRelationshipType) {
      this.toast.warning('Vui lòng chọn loại quan hệ chính');
      return;
    }

    const validSubRelationships = this.createForm.subRelationships
      .filter((s) => !s.isDeleted)
      .map((s) => ({
        sourceUnits: s.sourceUnits,
        targetUnits: s.targetUnits,
      }));

    const request: CreateRelationshipRequest = {
      sourceDocumentId: this.selectedDocumentId,
      targetDocumentId: this.createForm.targetDoc.id,
      relationshipType: this.getRelationshipTypeValue(
        this.createForm.mainRelationshipType,
      )!,
      effectiveDate: this.createForm.effectiveDate,
      note: this.createForm.note,
      subRelationships: validSubRelationships,
    };

    try {
      await this.relationshipSvc.createRelationship(request).toPromise();
      this.closeCreateModal();
      this.refreshRelationships();
      this.toast.success('Tạo quan hệ thành công');
    } catch (error: any) {
      const errorMessage =
        error?.error?.message || 'Có lỗi xảy ra khi tạo quan hệ';
      this.toast.error(errorMessage);
    }
  }

  private async saveOnlySubs(): Promise<void> {
    if (!this.existingMainRelationship) return;

    const newSubs = this.createForm.subRelationships.filter(
      (s) => s.isNew && s.sourceUnits.length >= 1,
    );

    for (let i = 0; i < newSubs.length; i++) {
      const sub = newSubs[i];

      // Validate each sub before sending
      const validation = this.validateCreateSubRequest(sub, i);
      if (!validation.isValid) {
        validation.errors.forEach((error) => this.toast.error(error));
        continue;
      }

      const req: CreateSubRelationshipRequest = {
        mainRelationshipId: this.existingMainRelationship.id,
        sourceUnits: sub.sourceUnits,
        targetUnits: sub.targetUnits,
      };
      try {
        await this.relationshipSvc.createSubRelationship(req).toPromise();
      } catch (error: any) {
        this.toast.error(
          error?.error?.message || 'Lỗi khi tạo quan hệ chi tiết',
        );
      }
    }
  }

  async openEditModal(relation: RelationshipInfo): Promise<void> {
    if (!relation?.relatedDocument) {
      this.toast.error('Dữ liệu quan hệ không hợp lệ');
      return;
    }

    const targetDoc = this.allDocuments.find(
      (d) => d.id === relation.relatedDocument.id,
    );
    if (!targetDoc) {
      this.toast.error('Không tìm thấy văn bản đích');
      return;
    }

    this.editingRelation = relation;
    this.editForm = {
      relationshipId: relation.id,
      relationshipType:
        this.getRelationshipTypeValue(relation.relationshipType) ??
        relation.relationshipType,
      effectiveDate:
        relation.effectiveDate || new Date().toISOString().split('T')[0],
      note: relation.note || '',
      subRelationships: [],
      targetDoc,
    };

    this.activeDropdownId = null;
    this.isLoadingEditSubs = true;
    this.showEditModal = true;

    await this.loadExistingSubs(relation.id, 'edit');

    this.isLoadingEditSubs = false;
  }

  private async restoreSourceForEdit(form: SubRelationshipForm): Promise<void> {
    const units = this.getNonDocumentUnits(
      form.originalSourceUnits || form.sourceUnits,
    );

    const sortedUnits = [...units].sort((a, b) => {
      const order = { CHAPTER: 1, SECTION: 2, ARTICLE: 3, CLAUSE: 4 };
      return (
        (order[a.type as keyof typeof order] || 5) -
        (order[b.type as keyof typeof order] || 5)
      );
    });

    const chapterUnit = sortedUnits.find((u) => u.type === 'CHAPTER');
    const sectionUnit = sortedUnits.find((u) => u.type === 'SECTION');
    const articleUnit = sortedUnits.find((u) => u.type === 'ARTICLE');
    const clauseUnit = sortedUnits.find((u) => u.type === 'CLAUSE');

    if (chapterUnit) {
      form.sourceChapter = {
        id: chapterUnit.id,
        chapterNumber: +chapterUnit.number || 0,
        title: chapterUnit.title || '',
        summary: '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Chapter;
      try {
        const res = await this.unitSvc
          .getSections(
            this.selectedDocumentObj!.title,
            form.sourceChapter.chapterNumber,
          )
          .toPromise();
        form.sourceSections = res?.data || [];
      } catch {
        form.sourceSections = [];
      }
    }

    if (sectionUnit) {
      form.sourceSection = {
        id: sectionUnit.id,
        sectionNumber: +sectionUnit.number || 0,
        title: sectionUnit.title || '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Section;
    }

    if (articleUnit || clauseUnit) {
      let articleData = articleUnit;

      if (!articleData && clauseUnit) {
        try {
          const clausesRes = await this.unitSvc
            .getClauses(
              this.selectedDocumentObj!.title,
              form.sourceChapter?.chapterNumber,
              form.sourceSection?.sectionNumber,
              undefined,
            )
            .toPromise();
          const allClauses = clausesRes?.data || [];
          const foundClause = allClauses.find((c) => c.id === clauseUnit.id);
          if (foundClause && foundClause.articleId) {
            const articlesRes = await this.unitSvc
              .getArticlesByDocument(this.selectedDocumentObj!.title)
              .toPromise();
            const foundArticle = articlesRes?.data?.find(
              (a) => a.id === foundClause.articleId,
            );
            if (foundArticle) {
              articleData = {
                type: 'ARTICLE',
                id: foundArticle.id,
                number: foundArticle.articleNumber.toString(),
                title: foundArticle.title,
              } as ReferenceUnit;
            }
          }
        } catch (e) {
          console.error('Error fetching article for clause:', e);
        }
      }

      if (articleData) {
        form.sourceArticle = {
          id: articleData.id,
          articleNumber: +articleData.number || 0,
          title: articleData.title || '',
          content: '',
          orderIndex: 0,
          effectiveFrom: '',
          effectiveTo: '',
        } as Article;

        try {
          const res = await this.unitSvc
            .getClauses(
              this.selectedDocumentObj!.title,
              form.sourceChapter?.chapterNumber,
              form.sourceSection?.sectionNumber,
              form.sourceArticle.articleNumber,
            )
            .toPromise();
          form.sourceClauses = res?.data || [];
        } catch {
          form.sourceClauses = [];
        }
      }
    }

    if (clauseUnit) {
      form.sourceClause = {
        id: clauseUnit.id,
        clauseNumber: clauseUnit.number,
        content: clauseUnit.title || '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
        isPoint: clauseUnit.isPoint || clauseUnit.number?.includes('.'),
      } as Clause;
    }

    await this.loadSourceChapters(form);
    await this.loadSourceArticlesByDocument(form);
  }

  private getNonDocumentUnits(units: ReferenceUnit[]): ReferenceUnit[] {
    return units.filter((unit) => unit.type !== 'DOCUMENT');
  }

  private async restoreTargetForEdit(
    form: SubRelationshipForm,
    targetDoc: LegalDocument,
  ): Promise<void> {
    const units = this.getNonDocumentUnits(form.targetUnits);

    const sortedUnits = [...units].sort((a, b) => {
      const order = { CHAPTER: 1, SECTION: 2, ARTICLE: 3, CLAUSE: 4 };
      return (
        (order[a.type as keyof typeof order] || 5) -
        (order[b.type as keyof typeof order] || 5)
      );
    });

    const chapterUnit = sortedUnits.find((u) => u.type === 'CHAPTER');
    const sectionUnit = sortedUnits.find((u) => u.type === 'SECTION');
    const articleUnit = sortedUnits.find((u) => u.type === 'ARTICLE');
    const clauseUnit = sortedUnits.find((u) => u.type === 'CLAUSE');

    if (chapterUnit) {
      form.targetChapter = {
        id: chapterUnit.id,
        chapterNumber: +chapterUnit.number || 0,
        title: chapterUnit.title || '',
        summary: '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Chapter;
      try {
        const res = await this.unitSvc
          .getSections(targetDoc.title, form.targetChapter.chapterNumber)
          .toPromise();
        form.targetSections = res?.data || [];
      } catch {
        form.targetSections = [];
      }
    }

    if (sectionUnit) {
      form.targetSection = {
        id: sectionUnit.id,
        sectionNumber: +sectionUnit.number || 0,
        title: sectionUnit.title || '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
      } as Section;
    }

    if (articleUnit || clauseUnit) {
      let articleData = articleUnit;

      if (!articleData && clauseUnit) {
        try {
          const clausesRes = await this.unitSvc
            .getClauses(
              targetDoc.title,
              form.targetChapter?.chapterNumber,
              form.targetSection?.sectionNumber,
              undefined,
            )
            .toPromise();
          const allClauses = clausesRes?.data || [];
          const foundClause = allClauses.find((c) => c.id === clauseUnit.id);
          if (foundClause && foundClause.articleId) {
            const articlesRes = await this.unitSvc
              .getArticlesByDocument(targetDoc.title)
              .toPromise();
            const foundArticle = articlesRes?.data?.find(
              (a) => a.id === foundClause.articleId,
            );
            if (foundArticle) {
              articleData = {
                type: 'ARTICLE',
                id: foundArticle.id,
                number: foundArticle.articleNumber.toString(),
                title: foundArticle.title,
              } as ReferenceUnit;
            }
          }
        } catch (e) {
          console.error('Error fetching article for clause:', e);
        }
      }

      if (articleData) {
        form.targetArticle = {
          id: articleData.id,
          articleNumber: +articleData.number || 0,
          title: articleData.title || '',
          content: '',
          orderIndex: 0,
          effectiveFrom: '',
          effectiveTo: '',
        } as Article;

        try {
          const res = await this.unitSvc
            .getClauses(
              targetDoc.title,
              form.targetChapter?.chapterNumber,
              form.targetSection?.sectionNumber,
              form.targetArticle.articleNumber,
            )
            .toPromise();
          form.targetClauses = res?.data || [];
        } catch {
          form.targetClauses = [];
        }
      }
    }

    if (clauseUnit) {
      form.targetClause = {
        id: clauseUnit.id,
        clauseNumber: clauseUnit.number,
        content: clauseUnit.title || '',
        orderIndex: 0,
        effectiveFrom: '',
        effectiveTo: '',
        isPoint: clauseUnit.isPoint || clauseUnit.number?.includes('.'),
      } as Clause;
    }

    await this.loadTargetChaptersForEdit(form);
    await this.loadTargetArticlesByDocumentForEdit(form);

    if (
      clauseUnit &&
      form.targetArticle &&
      !form.targetUnits.some(
        (u) => u.type === 'ARTICLE' && u.id === form.targetArticle!.id,
      )
    ) {
      const articleUnitRef: ReferenceUnit = {
        type: 'ARTICLE',
        id: form.targetArticle.id,
        number: form.targetArticle.articleNumber.toString(),
        title: form.targetArticle.title,
      };
      const docIndex = form.targetUnits.findIndex((u) => u.type === 'DOCUMENT');
      if (docIndex !== -1) {
        form.targetUnits.splice(docIndex + 1, 0, articleUnitRef);
      } else {
        form.targetUnits.unshift(articleUnitRef);
      }
    }
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingRelation = null;
    this.editForm = {
      relationshipId: null,
      relationshipType: '',
      effectiveDate: '',
      note: '',
      subRelationships: [],
      targetDoc: null,
    };
    this.activeDropdownId = null;
  }

  onEditTypeSelect(item: DropdownItem): void {
    this.editForm.relationshipType = item.value;
  }

  addEditSub(): void {
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) {
      this.toast.error('Không tìm thấy văn bản đích');
      return;
    }
    const newSub = createEmptySubForm();
    newSub.isNew = true;
    newSub.isDeleted = false;
    this.editForm.subRelationships.push(newSub);
    const idx = this.editForm.subRelationships.length - 1;
    this.buildSourcePath(idx, 'edit');
    this.buildTargetPath(idx, 'edit');
    this.loadSourceChapters(newSub);
    this.loadSourceArticlesByDocument(newSub);
    this.loadTargetChaptersForEdit(newSub);
    this.loadTargetArticlesByDocumentForEdit(newSub);

    setTimeout(() => {
      this.editSubRelationshipEnd?.nativeElement?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    }, 50);
  }

  async loadTargetChaptersForEdit(sub: SubRelationshipForm): Promise<void> {
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) return;
    sub.targetChaptersLoading = true;
    try {
      const res = await this.unitSvc.getChapters(targetDoc.title).toPromise();
      sub.targetChapters = res?.data || [];
    } catch {
      sub.targetChapters = [];
    } finally {
      sub.targetChaptersLoading = false;
    }
  }

  async loadTargetArticlesByDocumentForEdit(
    sub: SubRelationshipForm,
  ): Promise<void> {
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) return;
    sub.targetArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticlesByDocument(targetDoc.title)
        .toPromise();
      sub.targetArticles = res?.data || [];
    } catch {
      sub.targetArticles = [];
    } finally {
      sub.targetArticlesLoading = false;
    }
  }

  removeEditSub(idx: number): void {
    const sub = this.editForm.subRelationships[idx];
    if (sub.isNew) {
      this.editForm.subRelationships.splice(idx, 1);
    } else {
      sub.isDeleted = true;
    }
  }

  async onEditSelectSourceChapter(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const chapter: Chapter = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    sub.sourceChapter = chapter;
    sub.sourceSection = null;
    sub.sourceArticle = null;
    sub.sourceClause = null;
    sub.sourceSelectionMode = 'structure';
    sub.sourceSectionsLoading = true;
    try {
      const res = await this.unitSvc
        .getSections(this.selectedDocumentObj!.title, chapter.chapterNumber)
        .toPromise();
      sub.sourceSections = res?.data || [];
    } catch {
      sub.sourceSections = [];
    } finally {
      sub.sourceSectionsLoading = false;
    }
    sub.sourceArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          this.selectedDocumentObj!.title,
          chapter.chapterNumber,
          undefined,
        )
        .toPromise();
      sub.sourceArticles = res?.data || [];
    } catch {
      sub.sourceArticles = [];
    } finally {
      sub.sourceArticlesLoading = false;
    }
    this.buildSourcePath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onEditSelectSourceSection(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const section: Section = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    sub.sourceSection = section;
    sub.sourceArticle = null;
    sub.sourceClause = null;
    sub.sourceArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          this.selectedDocumentObj!.title,
          sub.sourceChapter?.chapterNumber,
          section.sectionNumber,
        )
        .toPromise();
      sub.sourceArticles = res?.data || [];
    } catch {
      sub.sourceArticles = [];
    } finally {
      sub.sourceArticlesLoading = false;
    }
    this.buildSourcePath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onEditSelectSourceArticle(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    sub.sourceArticle = article;
    sub.sourceClause = null;
    sub.sourceClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          this.selectedDocumentObj!.title,
          sub.sourceChapter?.chapterNumber,
          sub.sourceSection?.sectionNumber,
          article.articleNumber,
        )
        .toPromise();
      sub.sourceClauses = res?.data || [];
    } catch {
      sub.sourceClauses = [];
    } finally {
      sub.sourceClausesLoading = false;
    }
    this.buildSourcePath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  onEditSelectSourceClause(item: DropdownItem, idx: number): void {
    this.editForm.subRelationships[idx].sourceClause = JSON.parse(item.value);
    this.buildSourcePath(idx, 'edit');
    this.closeAllDropdowns();
    this.editForm.subRelationships[idx].validationErrors = [];
  }

  async onEditSelectSourceArticleShortcut(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    sub.sourceArticle = article;
    sub.sourceChapter = null;
    sub.sourceSection = null;
    sub.sourceClause = null;
    sub.sourceSelectionMode = 'quick';
    sub.sourceClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          this.selectedDocumentObj!.title,
          undefined,
          undefined,
          article.articleNumber,
        )
        .toPromise();
      sub.sourceClauses = res?.data || [];
    } catch {
      sub.sourceClauses = [];
    } finally {
      sub.sourceClausesLoading = false;
    }
    this.buildSourcePath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onEditSelectTargetChapter(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const chapter: Chapter = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) return;
    sub.targetChapter = chapter;
    sub.targetSection = null;
    sub.targetArticle = null;
    sub.targetClause = null;
    sub.targetSelectionMode = 'structure';
    sub.targetSectionsLoading = true;
    try {
      const res = await this.unitSvc
        .getSections(targetDoc.title, chapter.chapterNumber)
        .toPromise();
      sub.targetSections = res?.data || [];
    } catch {
      sub.targetSections = [];
    } finally {
      sub.targetSectionsLoading = false;
    }
    sub.targetArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(targetDoc.title, chapter.chapterNumber, undefined)
        .toPromise();
      sub.targetArticles = res?.data || [];
    } catch {
      sub.targetArticles = [];
    } finally {
      sub.targetArticlesLoading = false;
    }
    this.buildTargetPath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onEditSelectTargetSection(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const section: Section = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) return;
    sub.targetSection = section;
    sub.targetArticle = null;
    sub.targetClause = null;
    sub.targetArticlesLoading = true;
    try {
      const res = await this.unitSvc
        .getArticles(
          targetDoc.title,
          sub.targetChapter?.chapterNumber,
          section.sectionNumber,
        )
        .toPromise();
      sub.targetArticles = res?.data || [];
    } catch {
      sub.targetArticles = [];
    } finally {
      sub.targetArticlesLoading = false;
    }
    this.buildTargetPath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async onEditSelectTargetArticle(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) return;
    sub.targetArticle = article;
    sub.targetClause = null;
    sub.targetClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          targetDoc.title,
          sub.targetChapter?.chapterNumber,
          sub.targetSection?.sectionNumber,
          article.articleNumber,
        )
        .toPromise();
      sub.targetClauses = res?.data || [];
    } catch {
      sub.targetClauses = [];
    } finally {
      sub.targetClausesLoading = false;
    }
    this.buildTargetPath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  onEditSelectTargetClause(item: DropdownItem, idx: number): void {
    this.editForm.subRelationships[idx].targetClause = JSON.parse(item.value);
    this.buildTargetPath(idx, 'edit');
    this.closeAllDropdowns();
    this.editForm.subRelationships[idx].validationErrors = [];
  }

  async onEditSelectTargetArticleShortcut(
    item: DropdownItem,
    idx: number,
  ): Promise<void> {
    const article: Article = JSON.parse(item.value);
    const sub = this.editForm.subRelationships[idx];
    const targetDoc = this.editForm.targetDoc;
    if (!targetDoc) return;
    sub.targetArticle = article;
    sub.targetChapter = null;
    sub.targetSection = null;
    sub.targetClause = null;
    sub.targetSelectionMode = 'quick';
    sub.targetClausesLoading = true;
    try {
      const res = await this.unitSvc
        .getClauses(
          targetDoc.title,
          undefined,
          undefined,
          article.articleNumber,
        )
        .toPromise();
      sub.targetClauses = res?.data || [];
    } catch {
      sub.targetClauses = [];
    } finally {
      sub.targetClausesLoading = false;
    }
    this.buildTargetPath(idx, 'edit');
    this.closeAllDropdowns();
    sub.validationErrors = [];
  }

  async submitEdit(): Promise<void> {
    // Validate form before submission
    const validation = this.validateEditForm();
    if (!validation.isValid) {
      validation.errors.forEach((error) => this.toast.error(error));
      return;
    }

    const editingRelation = this.editingRelation;
    if (!editingRelation) return;

    this.isSubmitting = true;

    try {
      // 1. Cập nhật quan hệ chính trực tiếp qua service
      await this.relationshipSvc
        .updateRelationship({
          relationshipId: editingRelation.id,
          relationshipType: this.getRelationshipTypeValue(
            this.editForm.relationshipType,
          )!,
          effectiveDate: this.editForm.effectiveDate,
          note: this.editForm.note,
        })
        .toPromise();

      // 2. Phân loại sub-relationships
      const toDelete: SubRelationshipForm[] = [];
      const toCreate: SubRelationshipForm[] = [];
      const toUpdate: SubRelationshipForm[] = [];

      for (const sub of this.editForm.subRelationships) {
        if (
          sub.isDeleted &&
          !sub.isNew &&
          sub.groupId !== undefined &&
          sub.groupId >= 0
        ) {
          toDelete.push(sub);
        } else if (
          sub.isNew &&
          !sub.isDeleted &&
          sub.sourceUnits.length >= 1 &&
          sub.targetUnits.length >= 1
        ) {
          toCreate.push(sub);
        } else if (
          !sub.isNew &&
          !sub.isDeleted &&
          sub.groupId !== undefined &&
          sub.groupId >= 0 &&
          this.isSubChanged(sub)
        ) {
          toUpdate.push(sub);
        }
      }

      // 3. Xóa sub
      for (const sub of toDelete) {
        try {
          await this.relationshipSvc
            .deleteSubRelationship(sub.id!, sub.groupId!)
            .toPromise();
        } catch (error: any) {
          this.toast.error(
            error?.error?.message || 'Lỗi khi xóa quan hệ chi tiết',
          );
        }
      }

      // 4. Tạo sub mới (validate each)
      for (let i = 0; i < toCreate.length; i++) {
        const sub = toCreate[i];
        const validation = this.validateCreateSubRequest(sub, i);
        if (!validation.isValid) {
          validation.errors.forEach((error) => this.toast.error(error));
          continue;
        }

        const req: CreateSubRelationshipRequest = {
          mainRelationshipId: editingRelation.id,
          sourceUnits: sub.sourceUnits,
          targetUnits: sub.targetUnits,
        };
        try {
          await this.relationshipSvc.createSubRelationship(req).toPromise();
        } catch (error: any) {
          this.toast.error(
            error?.error?.message || 'Lỗi khi tạo quan hệ chi tiết',
          );
        }
      }

      // 5. Cập nhật sub đã thay đổi (validate each)
      for (let i = 0; i < toUpdate.length; i++) {
        const sub = toUpdate[i];
        const validation = this.validateUpdateSubRequest(sub, i);
        if (!validation.isValid) {
          validation.errors.forEach((error) => this.toast.error(error));
          continue;
        }

        const req: UpdateSubRelationshipRequest = {
          mappingId: sub.id!,
          groupId: sub.groupId!,
          sourceUnits: sub.sourceUnits,
          targetUnits: sub.targetUnits,
        };
        try {
          await this.relationshipSvc.updateSubRelationship(req).toPromise();
        } catch (error: any) {
          this.toast.error(
            error?.error?.message || 'Lỗi khi cập nhật quan hệ chi tiết',
          );
        }
      }

      this.toast.success('Cập nhật quan hệ thành công');
      this.closeEditModal();
      this.refreshRelationships();
    } catch (error: any) {
      this.toast.error(
        error?.error?.message || 'Có lỗi xảy ra khi cập nhật quan hệ',
      );
    } finally {
      this.isSubmitting = false;
    }
  }

  private isSubChanged(sub: SubRelationshipForm): boolean {
    if (!sub.originalSourceUnits || !sub.originalTargetUnits) return true;

    const areUnitsEqual = (a: ReferenceUnit[], b: ReferenceUnit[]): boolean => {
      const aFiltered = a.filter((u) => u.type !== 'DOCUMENT');
      const bFiltered = b.filter((u) => u.type !== 'DOCUMENT');
      if (aFiltered.length !== bFiltered.length) return false;
      for (let i = 0; i < aFiltered.length; i++) {
        if (aFiltered[i].id !== bFiltered[i].id) return false;
        if (aFiltered[i].type !== bFiltered[i].type) return false;
      }
      return true;
    };

    return (
      !areUnitsEqual(sub.sourceUnits, sub.originalSourceUnits) ||
      !areUnitsEqual(sub.targetUnits, sub.originalTargetUnits)
    );
  }

  confirmDelete(relation: RelationshipInfo): void {
    this.deleteTarget = {
      id: relation.id,
      title: relation.relatedDocument.title,
    };
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
    this.deleteTarget = null;
  }

  executeDelete(): void {
    if (this.deleteTarget) {
      this.store.dispatch(
        DocumentRelationshipActions.deleteRelationship({
          relationshipId: this.deleteTarget.id,
        }),
      );
      this.cancelDelete();
    }
  }

  confirmDeleteSub(sub: SubRelationshipForm, index: number): void {
    const sourceLeaf = sub.sourceUnits[sub.sourceUnits.length - 1];
    const targetLeaf = sub.targetUnits[sub.targetUnits.length - 1];
    const displayText =
      sourceLeaf && targetLeaf
        ? `${this.getShortDisplay(sourceLeaf)} → ${this.getShortDisplay(targetLeaf)}`
        : `Quan hệ chi tiết #${index + 1}`;

    this.deleteSubTarget = {
      subId: sub.id || 0,
      subGroupId: sub.groupId ?? -1,
      subIndex: index,
      displayText,
    };
    this.showDeleteSubConfirm = true;
  }

  cancelDeleteSub(): void {
    this.showDeleteSubConfirm = false;
    this.deleteSubTarget = null;
  }

  async executeDeleteSub(): Promise<void> {
    if (!this.deleteSubTarget) return;

    const { subId, subGroupId, subIndex } = this.deleteSubTarget;
    const sub = this.editForm.subRelationships[subIndex];

    const isSavedSub = sub && !sub.isNew && subGroupId >= 0;

    if (isSavedSub) {
      try {
        await this.relationshipSvc
          .deleteSubRelationship(subId, subGroupId)
          .toPromise();
        this.editForm.subRelationships.splice(subIndex, 1);
        this.refreshRelationships();
        this.toast.success('Đã xóa quan hệ chi tiết');
      } catch (error: any) {
        this.toast.error(error?.error?.message || 'Có lỗi xảy ra khi xóa');
      }
    } else {
      this.editForm.subRelationships.splice(subIndex, 1);
      this.toast.info('Đã xóa quan hệ chi tiết (chưa lưu)');
    }

    this.cancelDeleteSub();
  }

  toggleSubRelationExpand(sub: SubRelationshipForm): void {
    if (sub) sub.isExpanded = !sub.isExpanded;
  }
}
