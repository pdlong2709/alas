import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Observable, Subscription, combineLatest, concatMap, filter, from, map, of, take, throwError } from 'rxjs';
import { Action, ActionsSubject, Store } from '@ngrx/store';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';

import {
  ArticleInfo,
  ChapterInfo,
  ClauseInfo,
  DocumentInfo,
  EditLegalArticleRequest,
  EditLegalChapterRequest,
  EditLegalClauseRequest,
  EditLegalDocumentRequest,
  EditLegalSectionRequest,
  SectionInfo,
} from '@features/models/legal-document.model';
import { DocumentStatus, DocumentType } from '@shared/enums/document.enum';
import { ToastService } from '@shared/components/toast/toast.service';
import {
  DocumentStateService,
  FlatTreeNode,
  InsertDirection,
  TreeNodeType,
} from '@features/admin/create-legal-document/services/document-state.service';
import { LegalDocumentDetailService } from '@features/legal/services/legal-document-detail.service';
import { DocumentInfo as DetailDocumentInfo } from '@features/models/legal-document-detail.model';
import * as LegalDocMgmtActions from '@features/admin/legal-document-management/store/legal-document-management.action';

interface SaveOperation {
  requestAction: Action;
  successType: string;
  failureType: string;
}

@Component({
  selector: 'app-admin-legal-document-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, EditorModule],
  templateUrl: './admin-legal-document-detail.component.html',
  styleUrl: './admin-legal-document-detail.component.scss',
  providers: [{ provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' }],
})
export class AdminLegalDocumentDetailComponent implements OnInit, OnDestroy {
  private static readonly SAVE_OPERATION_WARNING_THRESHOLD = 3;

  @ViewChild('treeContainer') private treeContainerRef?: ElementRef<HTMLDivElement>;
  @ViewChild('selectedNodeDetailCard') private selectedNodeDetailCardRef?: ElementRef<HTMLDivElement>;

  readonly documentTypes = [
    { value: DocumentType.LAW, label: 'Luật' },
    { value: DocumentType.DECREE, label: 'Nghị định' },
    { value: DocumentType.CIRCULAR, label: 'Thông tư' },
  ];

  readonly documentStatuses = [
    { value: DocumentStatus.VALID, label: 'Còn hiệu lực' },
    { value: DocumentStatus.EXPIRED, label: 'Hết hiệu lực' },
    { value: DocumentStatus.REPLACED, label: 'Đã được thay thế' },
  ];

  readonly detailEditorInit = {
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'lists link table wordcount autoresize',
    toolbar: 'undo redo | bold italic underline | bullist numlist | link table | removeformat',
    menubar: false,
    branding: false,
    elementpath: false,
    min_height: 220,
    autoresize_bottom_margin: 10,
    placeholder: 'Nhập nội dung chi tiết...',
    content_style: 'body { font-family: Inter, sans-serif; font-size: 14px; }',
  };

  readonly treeEditorInit = {
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'lists link autoresize',
    toolbar: 'undo redo | bold italic underline | bullist numlist | removeformat',
    menubar: false,
    branding: false,
    elementpath: false,
    min_height: 140,
    autoresize_bottom_margin: 8,
    placeholder: 'Nhập nội dung...',
    content_style: 'body { font-family: Inter, sans-serif; font-size: 13px; }',
  };

  readonly flatNodes$: Observable<FlatTreeNode[]>;
  readonly selectedKey$: Observable<string | null>;
  readonly selectedNode$: Observable<FlatTreeNode | null>;
  readonly canUndo$: Observable<boolean>;
  readonly canRedo$: Observable<boolean>;

  selectedKey: string | null = null;
  selectedNode: FlatTreeNode | null = null;

  metadata: Pick<
    DocumentInfo,
    | 'documentCode'
    | 'documentType'
    | 'title'
    | 'issuingBody'
    | 'issueDate'
    | 'effectiveDate'
    | 'expireDate'
    | 'gazetteNumber'
    | 'documentStatus'
    | 'sourceUrl'
  > = {
    documentCode: '',
    documentType: DocumentType.DECREE,
    title: '',
    issuingBody: '',
    issueDate: '',
    effectiveDate: '',
    expireDate: '',
    gazetteNumber: '',
    documentStatus: DocumentStatus.VALID,
    sourceUrl: '',
  };

  isLoading = false;
  isSaving = false;
  loadError = '';
  isEditMode = false;
  isQuickActionCollapsed = false;
  documentId = 0;
  hasLoadedDocument = false;

  flatNodes: FlatTreeNode[] = [];
  draggingNodeKey: string | null = null;
  inlineEditingNodeKey: string | null = null;
  inlineEditingField: 'title' | 'content' | null = null;
  inlineEditingValue = '';

  private currentFlatNodes: FlatTreeNode[] = [];
  private originalDocumentSnapshot: DocumentInfo | null = null;
  private requestedMode: 'view' | 'edit' = 'view';
  private readonly selectedNodeKeySubject = new BehaviorSubject<string | null>(null);
  private readonly subscriptions = new Subscription();

  constructor(
    private readonly documentStateService: DocumentStateService,
    private readonly detailService: LegalDocumentDetailService,
    private readonly store: Store,
    private readonly actionsSubject: ActionsSubject,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toastService: ToastService
  ) {
    this.flatNodes$ = this.documentStateService.flatNodes$;
    this.canUndo$ = this.documentStateService.canUndo$;
    this.canRedo$ = this.documentStateService.canRedo$;
    this.selectedKey$ = this.selectedNodeKeySubject.asObservable();
    this.selectedNode$ = combineLatest([this.flatNodes$, this.selectedKey$]).pipe(
      map(([nodes, key]) => nodes.find((node) => node.key === key) ?? null)
    );

    this.subscriptions.add(this.selectedKey$.subscribe((key) => (this.selectedKey = key)));
    this.subscriptions.add(this.selectedNode$.subscribe((node) => (this.selectedNode = node)));
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this.route.queryParamMap.subscribe((queryParams) => {
        this.requestedMode = queryParams.get('mode') === 'edit' ? 'edit' : 'view';
        this.applyRequestedMode();
      })
    );

    this.subscriptions.add(
      this.flatNodes$.subscribe((nodes) => {
        this.currentFlatNodes = nodes;
        this.flatNodes = nodes;
      })
    );

    this.subscriptions.add(
      this.route.paramMap.subscribe((params) => {
        const id = Number(params.get('id'));
        if (!id || Number.isNaN(id)) {
          this.loadError = 'ID văn bản không hợp lệ.';
          return;
        }

        this.documentId = id;
        this.fetchDocumentDetail(id);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  switchMode(mode: 'view' | 'edit'): void {
    if (mode === 'edit' && !this.canEditCurrentDocument()) {
      this.toastService.warning('Chỉ văn bản ở trạng thái Bản nháp mới được chỉnh sửa.');
      return;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode },
      queryParamsHandling: 'merge',
    });
  }

  goBackToManagement(): void {
    this.router.navigate(['/admin/legal-document-management']);
  }

  toggleQuickActionDock(): void {
    this.isQuickActionCollapsed = !this.isQuickActionCollapsed;
  }

  scrollToSelectedNodeDetail(): void {
    if (!this.selectedNode) {
      this.toastService.info('Hãy chọn một node trước khi xem chi tiết.');
      return;
    }

    setTimeout(() => {
      const detailCard = this.selectedNodeDetailCardRef?.nativeElement;
      if (!detailCard) {
        this.toastService.warning('Chưa hiển thị khu vực Chi Tiết Nút Đang Chọn.');
        return;
      }

      detailCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 0);
  }

  scrollToCurrentEditingField(): void {
    if (!this.isEditMode) {
      this.toastService.info('Hãy bật chế độ chỉnh sửa trước khi dùng hành động này.');
      return;
    }

    if (this.inlineEditingNodeKey && this.inlineEditingField) {
      this.scrollToNode(this.inlineEditingNodeKey);
      this.focusInlineEditor(this.inlineEditingNodeKey, this.inlineEditingField);
      return;
    }

    if (this.selectedNode) {
      this.scrollToSelectedNodeDetail();
      this.focusSelectedNodeDetailField();
      return;
    }

    this.toastService.info('Chưa có node nào được chọn để điều hướng tới vùng chỉnh sửa.');
  }

  saveChanges(): void {
    if (!this.canEditCurrentDocument()) {
      this.toastService.warning('Văn bản không ở trạng thái Bản nháp nên không thể chỉnh sửa.');
      this.switchMode('view');
      return;
    }

    const snapshot = this.documentStateService.getDocumentSnapshot();
    if (!snapshot) {
      this.toastService.warning('Chưa có dữ liệu để cập nhật.');
      return;
    }

    if (!this.hasTreeData(snapshot)) {
      this.toastService.warning('Cây văn bản đang trống. Vui lòng thêm nội dung trước khi lưu.');
      return;
    }

    if (!snapshot.id || Number.isNaN(snapshot.id)) {
      this.toastService.error('Thiếu documentId hợp lệ để cập nhật.');
      return;
    }

    this.isSaving = true;
    const preparedSnapshot = this.applyEffectiveDateFallback(snapshot);
    const operations = this.buildSaveOperations(preparedSnapshot);

    if (operations.length === 0) {
      this.isSaving = false;
      this.toastService.success('Không có thay đổi để lưu.');
      return;
    }

    this.notifyIfLargeSaveBatch(operations.length);

    const save$: Observable<unknown> = from(operations).pipe(
      concatMap((operation) => this.dispatchAndWait(operation)),
      map(() => null)
    );

    save$.subscribe({
      next: () => {
        this.isSaving = false;
        this.originalDocumentSnapshot = this.cloneDocument(preparedSnapshot);
        this.toastService.clearAll();
        this.toastService.success('Đã cập nhật cây văn bản thành công.');
      },
      error: (error: unknown) => {
        this.isSaving = false;
        const errorObj = error as { error?: { message?: string }; message?: string };
        const message = errorObj?.error?.message || errorObj?.message || 'Không thể cập nhật văn bản.';
        this.toastService.clearAll();
        this.toastService.error(message);
      },
    });
  }

  private notifyIfLargeSaveBatch(operationCount: number): void {
    if (operationCount < AdminLegalDocumentDetailComponent.SAVE_OPERATION_WARNING_THRESHOLD) {
      return;
    }

    this.toastService.warning(
      `Bạn đang lưu ${operationCount} nhóm thay đổi nên hệ thống sẽ gọi ${operationCount} API. Hãy lưu từng phần nhỏ để thao tác mượt hơn.`,
      6500
    );
  }

  onDrop(event: CdkDragDrop<FlatTreeNode[]>): void {
    if (!this.isEditMode || event.previousIndex === event.currentIndex) return;

    const allNodes = event.container.data as FlatTreeNode[];
    if (!allNodes || allNodes.length === 0) return;

    const fromNode = allNodes[event.previousIndex] ?? (event.item.data as FlatTreeNode);
    const toNode = allNodes[event.currentIndex] ?? this.currentFlatNodes[event.currentIndex];
    if (!fromNode || !toNode) return;

    const movedNodeId = fromNode.id;
    const movedNodeType = fromNode.type;

    const sameType = fromNode.type === toNode.type;
    const sameParent = fromNode.parentKey === toNode.parentKey;

    if (sameType && sameParent) {
      try {
        const result = this.documentStateService.reorderByNodeKeys(fromNode.key, toNode.key);
        if (!result.success) {
          this.toastService.warning(result.reason || 'Không thể sắp xếp node.');
          return;
        }
      } catch {
        this.toastService.error('Sắp xếp node thất bại.');
        return;
      }
      this.documentStateService.expandAll();
      this.focusMovedNode(movedNodeId, movedNodeType);
      return;
    }

    try {
      const result = this.documentStateService.moveNodeCrossParent(fromNode.key, toNode.key);
      if (!result.success) {
        this.toastService.warning(result.reason || 'Không thể kéo node sang nhánh mới.');
        return;
      }
    } catch {
      this.toastService.error('Di chuyển node thất bại.');
      return;
    }

    this.documentStateService.expandAll();
    this.focusMovedNode(movedNodeId, movedNodeType);
  }

  onDragStarted(node: FlatTreeNode): void {
    this.draggingNodeKey = node.key;
  }

  onDragEnded(): void {
    this.draggingNodeKey = null;
  }

  undo(): void {
    if (!this.isEditMode) return;
    this.documentStateService.undo();
  }

  redo(): void {
    if (!this.isEditMode) return;
    this.documentStateService.redo();
  }

  onSelectNode(node: FlatTreeNode): void {
    this.selectedNodeKeySubject.next(node.key);
    this.ensureNodeEffectiveRange(node);
  }

  toggleNode(node: FlatTreeNode): void {
    if (!node.isExpandable) return;
    this.documentStateService.toggleNode(node.key);
  }

  updateNodeField(node: FlatTreeNode, fieldName: string, value: string): void {
    if (!this.isEditMode) return;
    try {
      this.documentStateService.updateInlineField(node.key, fieldName, value);
    } catch {
      this.toastService.error('Cập nhật node thất bại.');
    }
  }

  addBefore(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'before');
  }

  addAfter(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'after');
  }

  addInside(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'inside');
  }

  addInsideSection(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'inside', 'section');
  }

  addInsideArticle(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'inside', 'article');
  }

  deleteInline(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    if (!this.isEditMode) return;
    this.documentStateService.deleteNode(node.key);
  }

  canAddInside(node: FlatTreeNode): boolean {
    return !!this.getDefaultChildType(node);
  }

  startInlineEdit(node: FlatTreeNode, field: 'title' | 'content', event?: Event): void {
    event?.stopPropagation();
    if (!this.isEditMode) return;

    this.onSelectNode(node);

    if (field === 'title' && (node.type === 'clause' || node.type === 'point')) {
      return;
    }

    if (field === 'content' && !this.canEditContent(node)) {
      return;
    }

    this.inlineEditingNodeKey = node.key;
    this.inlineEditingField = field;
    this.inlineEditingValue = field === 'title' ? this.getEditableTitle(node) : this.getEditableContent(node);
    this.focusInlineEditor(node.key, field);
  }

  isInlineEditing(node: FlatTreeNode, field: 'title' | 'content'): boolean {
    return this.inlineEditingNodeKey === node.key && this.inlineEditingField === field;
  }

  commitInlineEdit(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    if (!this.isEditMode) return;
    if (this.inlineEditingNodeKey !== node.key || !this.inlineEditingField) return;

    const field = this.inlineEditingField;
    const value = this.inlineEditingValue;
    const nodeField = field === 'title' ? 'title' : this.getContentFieldName(node);

    this.resetInlineEdit();

    if (!nodeField) return;
    this.updateNodeField(node, nodeField, value);
  }

  cancelInlineEdit(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.resetInlineEdit();
  }

  onInlineEditEnter(node: FlatTreeNode, event: KeyboardEvent): void {
    if (event.key !== 'Enter') return;
    if (this.inlineEditingField === 'content' && !event.ctrlKey) return;

    event.preventDefault();
    this.commitInlineEdit(node, event);
  }

  canEditContent(node: FlatTreeNode): boolean {
    return !!this.getContentFieldName(node);
  }

  getEditableContent(node: FlatTreeNode): string {
    return node.subtitle || '';
  }

  getNodeEffectiveFrom(node: FlatTreeNode): string {
    const document = this.documentStateService.getDocumentSnapshot();
    if (!document) return '';

    if (node.type === 'chapter') {
      return document.chapters[node.sourcePath.chapterIndex]?.effectiveFrom || '';
    }

    if (node.type === 'section') {
      return document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.effectiveFrom || '';
    }

    if (node.type === 'article') {
      return (
        document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.articles[
          node.sourcePath.articleIndex ?? -1
        ]?.effectiveFrom || ''
      );
    }

    return (
      document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.articles[
        node.sourcePath.articleIndex ?? -1
      ]?.clauses[node.sourcePath.clauseIndex ?? -1]?.effectiveFrom || ''
    );
  }

  getNodeEffectiveTo(node: FlatTreeNode): string {
    const document = this.documentStateService.getDocumentSnapshot();
    if (!document) return '';

    if (node.type === 'chapter') {
      return document.chapters[node.sourcePath.chapterIndex]?.effectiveTo || '';
    }

    if (node.type === 'section') {
      return document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.effectiveTo || '';
    }

    if (node.type === 'article') {
      return (
        document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.articles[
          node.sourcePath.articleIndex ?? -1
        ]?.effectiveTo || ''
      );
    }

    return (
      document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.articles[
        node.sourcePath.articleIndex ?? -1
      ]?.clauses[node.sourcePath.clauseIndex ?? -1]?.effectiveTo || ''
    );
  }

  expandAll(): void {
    this.documentStateService.expandAll();
  }

  collapseAll(): void {
    this.documentStateService.collapseAll();
  }

  syncMetadata(): void {
    if (!this.isEditMode) return;
    this.documentStateService.patchDocumentMetadata(this.metadata);
  }

  getNodeTypeLabel(type: FlatTreeNode['type']): string {
    if (type === 'chapter') return 'Chương';
    if (type === 'section') return 'Mục';
    if (type === 'article') return 'Điều';
    if (type === 'clause') return 'Khoản';
    return 'Điểm';
  }

  getEditableTitle(node: FlatTreeNode): string {
    if (node.type === 'clause' || node.type === 'point') return node.title;

    if (node.type === 'chapter') {
      return node.title.replace(/^\s*Chương\s+\d+\s*:\s*/iu, '');
    }

    if (node.type === 'section') {
      return node.title.replace(/^\s*Mục\s+\d+\s*:\s*/iu, '');
    }

    if (node.type === 'article') {
      return node.title.replace(/^\s*Điều\s+\d+\s*:\s*/iu, '');
    }

    return node.title;
  }

  trackByNodeKey(_: number, node: FlatTreeNode): string {
    return node.key;
  }

  toDisplayHtml(value: string | null | undefined): string {
    if (!value) return '';
    if (this.looksLikeHtml(value)) return value;
    return this.escapeHtml(value).replace(/\n/g, '<br/>');
  }

  private addNodeInline(node: FlatTreeNode, direction: InsertDirection, forcedChildType?: TreeNodeType): void {
    if (!this.isEditMode) return;
    const childType = direction === 'inside' ? forcedChildType ?? this.getDefaultChildType(node) : undefined;
    if (direction === 'inside' && !childType) return;

    this.documentStateService.addNodeRelative(node.key, direction, childType);

    if (direction === 'inside' && !node.isExpanded && node.isExpandable) {
      this.documentStateService.toggleNode(node.key);
    }
  }

  private getDefaultChildType(node: FlatTreeNode): TreeNodeType | undefined {
    if (node.type === 'chapter') return 'section';
    if (node.type === 'section') return 'article';
    if (node.type === 'article') return 'clause';
    if (node.type === 'clause') return 'point';
    return undefined;
  }

  private hasTreeData(snapshot: DocumentInfo): boolean {
    if (this.currentFlatNodes.length > 0) {
      return true;
    }

    return (snapshot.chapters?.length ?? 0) > 0;
  }

  private getContentFieldName(node: FlatTreeNode): 'summary' | 'content' | null {
    if (node.type === 'chapter') return 'summary';
    if (node.type === 'article' || node.type === 'clause' || node.type === 'point') return 'content';
    return null;
  }

  private resetInlineEdit(): void {
    this.inlineEditingNodeKey = null;
    this.inlineEditingField = null;
    this.inlineEditingValue = '';
  }

  private focusInlineEditor(nodeKey: string, field: 'title' | 'content'): void {
    setTimeout(() => {
      const container = this.treeContainerRef?.nativeElement;
      if (!container) return;

      const row = container.querySelector(`[data-node-key="${nodeKey}"]`) as HTMLElement | null;
      if (!row) return;

      const selector = field === 'title' ? '.tree-inline-input' : '.tree-inline-textarea';
      const editor = row.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!editor) return;

      editor.focus();
      if (field === 'title') {
        editor.select();
      }
    }, 0);
  }

  private focusMovedNode(nodeId: number, preferredType: FlatTreeNode['type']): void {
    setTimeout(() => {
      const nextKey = this.documentStateService.findNodeKeyByIdentity(nodeId, preferredType);
      if (!nextKey) return;

      this.selectedNodeKeySubject.next(nextKey);
      this.scrollToNode(nextKey);
    }, 0);
  }

  private scrollToNode(nodeKey: string): void {
    const container = this.treeContainerRef?.nativeElement;
    if (!container) return;

    const row = container.querySelector(`[data-node-key="${nodeKey}"]`) as HTMLElement | null;
    if (!row) return;

    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  private focusSelectedNodeDetailField(): void {
    setTimeout(() => {
      const card = this.selectedNodeDetailCardRef?.nativeElement;
      if (!card) return;

      const selector = 'input:not([disabled]), textarea:not([disabled]), select:not([disabled])';
      const firstEditableField = card.querySelector(selector) as HTMLElement | null;
      firstEditableField?.focus();
    }, 0);
  }

  private fetchDocumentDetail(id: number): void {
    this.isLoading = true;
    this.loadError = '';
    this.hasLoadedDocument = false;

    this.detailService.getLegalDocumentDetail(id).subscribe({
      next: (detailDocument) => {
        const mapped = this.mapDetailToEditorDocument(detailDocument);
        this.documentStateService.setDocument(mapped);
        this.originalDocumentSnapshot = this.documentStateService.getDocumentSnapshot();
        this.metadata = this.pickMetadata(mapped);
        this.hasLoadedDocument = true;
        this.applyRequestedMode();
        this.expandAll();
        this.selectFirstChapter(mapped);
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.loadError = error?.message || 'Không thể tải chi tiết văn bản.';
      },
    });
  }

  private selectFirstChapter(document: DocumentInfo): void {
    if (document.chapters.length === 0) return;
    this.selectedNodeKeySubject.next(`chapter:0:${document.chapters[0].id}`);
  }

  private pickMetadata(document: DocumentInfo): Pick<
    DocumentInfo,
    | 'documentCode'
    | 'documentType'
    | 'title'
    | 'issuingBody'
    | 'issueDate'
    | 'effectiveDate'
    | 'expireDate'
    | 'gazetteNumber'
    | 'documentStatus'
    | 'sourceUrl'
  > {
    return {
      documentCode: document.documentCode,
      documentType: document.documentType,
      title: document.title,
      issuingBody: document.issuingBody,
      issueDate: document.issueDate,
      effectiveDate: document.effectiveDate,
      expireDate: document.expireDate,
      gazetteNumber: document.gazetteNumber,
      documentStatus: document.documentStatus,
      sourceUrl: document.sourceUrl,
    };
  }

  private mapDetailToEditorDocument(detail: DetailDocumentInfo): DocumentInfo {
    return {
      id: detail.id,
      documentCode: detail.documentCode || '',
      documentType: this.normalizeDocumentType(detail.documentType),
      title: detail.title || '',
      issuingBody: detail.issuingBody || '',
      issueDate: detail.issueDate || '',
      effectiveDate: detail.effectiveDate || '',
      expireDate: detail.expireDate || '',
      gazetteNumber: detail.gazetteNumber || '',
      documentStatus: this.normalizeDocumentStatus(detail.documentStatus),
      sourceUrl: detail.sourceUrl || '',
      chapters: (detail.chapters || []).map((chapter, chapterIndex) => this.mapChapter(chapter, chapterIndex)),
    };
  }

  private mapChapter(chapter: DetailDocumentInfo['chapters'][number], chapterIndex: number): ChapterInfo {
    return {
      id: chapter.id,
      chapterNumber: chapter.chapterNumber,
      title: chapter.title || '',
      summary: chapter.summary || '',
      effectiveFrom: chapter.effectiveFrom || '',
      effectiveTo: chapter.effectiveTo || '',
      orderIndex: chapterIndex,
      sections: (chapter.sections || []).map((section, sectionIndex) => this.mapSection(section, sectionIndex)),
    };
  }

  private mapSection(section: DetailDocumentInfo['chapters'][number]['sections'][number], sectionIndex: number): SectionInfo {
    return {
      id: section.id,
      sectionNumber: section.sectionNumber,
      title: section.title || '',
      effectiveFrom: section.effectiveFrom || '',
      effectiveTo: section.effectiveTo || '',
      orderIndex: sectionIndex,
      articles: (section.articles || []).map((article, articleIndex) => this.mapArticle(article, articleIndex)),
    };
  }

  private mapArticle(article: DetailDocumentInfo['chapters'][number]['sections'][number]['articles'][number], articleIndex: number): ArticleInfo {
    return {
      id: article.id,
      articleNumber: article.articleNumber,
      title: article.title || '',
      content: article.content || '',
      effectiveFrom: article.effectiveFrom || '',
      effectiveTo: article.effectiveTo || '',
      orderIndex: articleIndex,
      clauses: (article.clauses || []).map((clause, clauseIndex) => this.mapClause(clause, clauseIndex)),
    };
  }

  private mapClause(clause: DetailDocumentInfo['chapters'][number]['sections'][number]['articles'][number]['clauses'][number], clauseIndex: number): ClauseInfo {
    return {
      id: clause.id,
      clauseNumber: clause.clauseNumber || `${clauseIndex + 1}`,
      content: clause.content || '',
      effectiveFrom: clause.effectiveFrom || '',
      effectiveTo: clause.effectiveTo || '',
      orderIndex: clauseIndex,
    };
  }

  private normalizeDocumentType(type: string): DocumentType {
    if (type === DocumentType.LAW || type === DocumentType.DECREE || type === DocumentType.CIRCULAR) {
      return type;
    }
    return DocumentType.DECREE;
  }

  private normalizeDocumentStatus(status: string): DocumentStatus {
    const normalized = (status || '').toUpperCase();

    if (
      normalized === DocumentStatus.VALID ||
      normalized === DocumentStatus.EXPIRED ||
      normalized === DocumentStatus.REPLACED ||
      normalized === 'DRAFT' ||
      normalized === 'INVALID'
    ) {
      return normalized as DocumentStatus;
    }

    return DocumentStatus.VALID;
  }

  canEditCurrentDocument(): boolean {
    return (this.metadata.documentStatus || '').toUpperCase() === 'DRAFT';
  }

  private applyRequestedMode(): void {
    if (!this.hasLoadedDocument) {
      this.isEditMode = false;
      return;
    }

    const shouldBeEdit = this.requestedMode === 'edit' && this.canEditCurrentDocument();

    if (this.requestedMode === 'edit' && !shouldBeEdit) {
      this.toastService.warning('Văn bản không ở trạng thái Bản nháp nên chỉ có thể xem chi tiết.');
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { mode: 'view' },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }

    this.isEditMode = shouldBeEdit;
  }

  private buildSaveOperations(current: DocumentInfo): SaveOperation[] {
    const original = this.originalDocumentSnapshot;
    if (!original) {
      return this.buildFallbackListOperations(current);
    }

    const operations: SaveOperation[] = [];

    if (this.isDocumentFieldChanged(original, current)) {
      operations.push(
        this.createSaveOperation(
          LegalDocMgmtActions.editLegalDocument({ payload: this.toEditDocumentRequest(current) }),
          LegalDocMgmtActions.editLegalDocumentSuccess.type,
          LegalDocMgmtActions.editLegalDocumentFailure.type
        )
      );
    }

    // Chapter level: always use list API when data changed (single item or full list).
    const chapterChanged =
      this.hasStructuralChange(original.chapters, current.chapters) ||
      this.hasAnyFieldChangeById(original.chapters, current.chapters, (previous, next) =>
        this.isChapterFieldChanged(previous, next)
      );

    if (chapterChanged) {
      operations.push(
        this.createSaveOperation(
          LegalDocMgmtActions.editListChapterByDocument({
            payload: {
              documentId: current.id,
              editChapterByDocumentRequestList: current.chapters.map((chapter) => this.toEditChapterRequest(chapter)),
            },
          }),
          LegalDocMgmtActions.editListChapterByDocumentSuccess.type,
          LegalDocMgmtActions.editListChapterByDocumentFailure.type
        )
      );
    }

    // Section / Article / Clause levels by chapter.
    current.chapters.forEach((chapter) => {
      const previousChapter = this.findById(original.chapters, chapter.id);
      const previousSections = previousChapter?.sections ?? [];

      const sectionChanged =
        this.hasStructuralChange(previousSections, chapter.sections) ||
        this.hasAnyFieldChangeById(previousSections, chapter.sections, (previous, next) =>
          this.isSectionFieldChanged(previous, next)
        );

      if (chapter.id > 0 && sectionChanged) {
        operations.push(
          this.createSaveOperation(
            LegalDocMgmtActions.editListSectionByChapter({
              payload: {
                chapterId: chapter.id,
                editSectionByChapterRequestList: chapter.sections.map((section) => this.toEditSectionRequest(section)),
              },
            }),
            LegalDocMgmtActions.editListSectionByChapterSuccess.type,
            LegalDocMgmtActions.editListSectionByChapterFailure.type
          )
        );
      }

      this.buildArticleOperationsForChapter(current, chapter, previousChapter, operations);
      this.buildClauseOperationsForChapter(chapter, previousChapter, operations);
    });

    // Fallback when document has no chapters but still has article structure (rare backend shape).
    if (current.chapters.length === 0) {
      const documentArticles = this.flattenArticles(current.chapters);
      const previousDocumentArticles = this.flattenArticles(original.chapters);
      if (this.hasStructuralChange(previousDocumentArticles, documentArticles)) {
        operations.push(
          this.createSaveOperation(
            LegalDocMgmtActions.editListArticleByDocument({
              payload: {
                documentId: current.id,
                editArticleByDocumentRequestList: documentArticles.map((article) => this.toEditArticleRequest(article)),
              },
            }),
            LegalDocMgmtActions.editListArticleByDocumentSuccess.type,
            LegalDocMgmtActions.editListArticleByDocumentFailure.type
          )
        );
      }
    }

    return operations;
  }

  private buildFallbackListOperations(current: DocumentInfo): SaveOperation[] {
    const operations: SaveOperation[] = [];

    operations.push(
      this.createSaveOperation(
        LegalDocMgmtActions.editLegalDocument({ payload: this.toEditDocumentRequest(current) }),
        LegalDocMgmtActions.editLegalDocumentSuccess.type,
        LegalDocMgmtActions.editLegalDocumentFailure.type
      )
    );

    operations.push(
      this.createSaveOperation(
        LegalDocMgmtActions.editListChapterByDocument({
          payload: {
            documentId: current.id,
            editChapterByDocumentRequestList: current.chapters.map((chapter) => this.toEditChapterRequest(chapter)),
          },
        }),
        LegalDocMgmtActions.editListChapterByDocumentSuccess.type,
        LegalDocMgmtActions.editListChapterByDocumentFailure.type
      )
    );

    current.chapters.forEach((chapter) => {
      if (chapter.id > 0) {
        operations.push(
          this.createSaveOperation(
            LegalDocMgmtActions.editListSectionByChapter({
              payload: {
                chapterId: chapter.id,
                editSectionByChapterRequestList: chapter.sections.map((section) => this.toEditSectionRequest(section)),
              },
            }),
            LegalDocMgmtActions.editListSectionByChapterSuccess.type,
            LegalDocMgmtActions.editListSectionByChapterFailure.type
          )
        );
      }

      this.buildArticleFallbackOperations(current, chapter, operations);

      chapter.sections.forEach((section) => {
        section.articles.forEach((article) => {
          if (article.id <= 0) return;
          operations.push(
            this.createSaveOperation(
              LegalDocMgmtActions.editListClauseByArticle({
                payload: {
                  articleId: article.id,
                  editClauseByArticleRequestList: article.clauses.map((clause) => this.toEditClauseRequest(clause)),
                },
              }),
              LegalDocMgmtActions.editListClauseByArticleSuccess.type,
              LegalDocMgmtActions.editListClauseByArticleFailure.type
            )
          );
        });
      });
    });

    return operations;
  }

  private buildArticleOperationsForChapter(
    currentDocument: DocumentInfo,
    currentChapter: ChapterInfo,
    previousChapter: ChapterInfo | undefined,
    operations: SaveOperation[]
  ): void {
    const hasValidSectionParent = currentChapter.sections.some((section) => section.id > 0 && section.sectionNumber !== null);

    if (hasValidSectionParent) {
      currentChapter.sections.forEach((section) => {
        const previousSection = this.findById(previousChapter?.sections ?? [], section.id);
        const previousArticles = previousSection?.articles ?? [];
        const articleChanged =
          this.hasStructuralChange(previousArticles, section.articles) ||
          this.hasAnyFieldChangeById(previousArticles, section.articles, (previous, next) =>
            this.isArticleFieldChanged(previous, next)
          );

        if (section.id > 0 && articleChanged) {
          operations.push(
            this.createSaveOperation(
              LegalDocMgmtActions.editListArticleBySection({
                payload: {
                  sectionId: section.id,
                  editArticleBySectionRequestList: section.articles.map((article) => this.toEditArticleRequest(article)),
                },
              }),
              LegalDocMgmtActions.editListArticleBySectionSuccess.type,
              LegalDocMgmtActions.editListArticleBySectionFailure.type
            )
          );
        }
      });
      return;
    }

    // No valid section parent => fallback to chapter/document list API.
    const currentArticles = this.flattenArticles([currentChapter]);
    const previousArticles = this.flattenArticles(previousChapter ? [previousChapter] : []);
    const articleChanged =
      this.hasStructuralChange(previousArticles, currentArticles) ||
      this.hasAnyFieldChangeById(previousArticles, currentArticles, (previous, next) =>
        this.isArticleFieldChanged(previous, next)
      );

    if (articleChanged) {
      if (currentChapter.id > 0) {
        operations.push(
          this.createSaveOperation(
            LegalDocMgmtActions.editListArticleByChapter({
              payload: {
                chapterId: currentChapter.id,
                editArticleByChapterRequestList: currentArticles.map((article) => this.toEditArticleRequest(article)),
              },
            }),
            LegalDocMgmtActions.editListArticleByChapterSuccess.type,
            LegalDocMgmtActions.editListArticleByChapterFailure.type
          )
        );
      } else {
        operations.push(
          this.createSaveOperation(
            LegalDocMgmtActions.editListArticleByDocument({
              payload: {
                documentId: currentDocument.id,
                editArticleByDocumentRequestList: currentArticles.map((article) => this.toEditArticleRequest(article)),
              },
            }),
            LegalDocMgmtActions.editListArticleByDocumentSuccess.type,
            LegalDocMgmtActions.editListArticleByDocumentFailure.type
          )
        );
      }
      return;
    }
  }

  private buildArticleFallbackOperations(
    currentDocument: DocumentInfo,
    currentChapter: ChapterInfo,
    operations: SaveOperation[]
  ): void {
    const hasValidSectionParent = currentChapter.sections.some((section) => section.id > 0 && section.sectionNumber !== null);
    if (hasValidSectionParent) {
      currentChapter.sections.forEach((section) => {
        if (section.id > 0) {
          operations.push(
            this.createSaveOperation(
              LegalDocMgmtActions.editListArticleBySection({
                payload: {
                  sectionId: section.id,
                  editArticleBySectionRequestList: section.articles.map((article) => this.toEditArticleRequest(article)),
                },
              }),
              LegalDocMgmtActions.editListArticleBySectionSuccess.type,
              LegalDocMgmtActions.editListArticleBySectionFailure.type
            )
          );
        }
      });
      return;
    }

    const chapterArticles = this.flattenArticles([currentChapter]);
    if (currentChapter.id > 0) {
      operations.push(
        this.createSaveOperation(
          LegalDocMgmtActions.editListArticleByChapter({
            payload: {
              chapterId: currentChapter.id,
              editArticleByChapterRequestList: chapterArticles.map((article) => this.toEditArticleRequest(article)),
            },
          }),
          LegalDocMgmtActions.editListArticleByChapterSuccess.type,
          LegalDocMgmtActions.editListArticleByChapterFailure.type
        )
      );
      return;
    }

    operations.push(
      this.createSaveOperation(
        LegalDocMgmtActions.editListArticleByDocument({
          payload: {
            documentId: currentDocument.id,
            editArticleByDocumentRequestList: chapterArticles.map((article) => this.toEditArticleRequest(article)),
          },
        }),
        LegalDocMgmtActions.editListArticleByDocumentSuccess.type,
        LegalDocMgmtActions.editListArticleByDocumentFailure.type
      )
    );
  }

  private buildClauseOperationsForChapter(
    currentChapter: ChapterInfo,
    previousChapter: ChapterInfo | undefined,
    operations: SaveOperation[]
  ): void {
    currentChapter.sections.forEach((section) => {
      const previousSection = this.findById(previousChapter?.sections ?? [], section.id);

      section.articles.forEach((article) => {
        const previousArticle = this.findById(previousSection?.articles ?? [], article.id);
        const previousClauses = previousArticle?.clauses ?? [];
        const clauseChanged =
          this.hasStructuralChange(previousClauses, article.clauses) ||
          this.hasAnyFieldChangeById(previousClauses, article.clauses, (previous, next) =>
            this.isClauseFieldChanged(previous, next)
          );

        if (article.id > 0 && clauseChanged) {
          operations.push(
            this.createSaveOperation(
              LegalDocMgmtActions.editListClauseByArticle({
                payload: {
                  articleId: article.id,
                  editClauseByArticleRequestList: article.clauses.map((clause) => this.toEditClauseRequest(clause)),
                },
              }),
              LegalDocMgmtActions.editListClauseByArticleSuccess.type,
              LegalDocMgmtActions.editListClauseByArticleFailure.type
            )
          );
        }
      });
    });
  }

  private hasAnyFieldChangeById<T extends { id: number }>(
    original: T[],
    current: T[],
    isFieldChanged: (previous: T, next: T) => boolean
  ): boolean {
    for (let index = 0; index < current.length; index += 1) {
      const currentItem = current[index];
      if (currentItem.id <= 0) {
        continue;
      }

      const previousItem = this.findById(original, currentItem.id);
      if (!previousItem) {
        continue;
      }

      if (isFieldChanged(previousItem, currentItem)) {
        return true;
      }
    }

    return false;
  }

  private createSaveOperation(requestAction: Action, successType: string, failureType: string): SaveOperation {
    return { requestAction, successType, failureType };
  }

  private dispatchAndWait(operation: SaveOperation): Observable<void> {
    this.store.dispatch(operation.requestAction);

    return this.actionsSubject.pipe(
      filter((action) => action.type === operation.successType || action.type === operation.failureType),
      take(1),
      concatMap((action) => {
        if (action.type === operation.failureType) {
          const failureAction = action as { error?: string };
          return throwError(() => new Error(failureAction.error || 'Không thể cập nhật văn bản.'));
        }

        return of(void 0);
      })
    );
  }

  private hasStructuralChange<T extends { id: number }>(original: T[], current: T[]): boolean {
    const originalIds = original.map((item) => item.id);
    const currentIds = current.map((item) => item.id);

    if (originalIds.length !== currentIds.length) return true;
    for (let index = 0; index < originalIds.length; index += 1) {
      if (originalIds[index] !== currentIds[index]) return true;
    }
    return false;
  }

  private isChapterFieldChanged(previous: ChapterInfo, current: ChapterInfo): boolean {
    return (
      previous.chapterNumber !== current.chapterNumber ||
      previous.title !== current.title ||
      previous.summary !== current.summary ||
      previous.effectiveFrom !== current.effectiveFrom ||
      previous.effectiveTo !== current.effectiveTo ||
      previous.orderIndex !== current.orderIndex
    );
  }

  private isDocumentFieldChanged(previous: DocumentInfo, current: DocumentInfo): boolean {
    return (
      previous.documentCode !== current.documentCode ||
      previous.documentType !== current.documentType ||
      previous.title !== current.title ||
      previous.issuingBody !== current.issuingBody ||
      previous.issueDate !== current.issueDate ||
      previous.effectiveDate !== current.effectiveDate ||
      previous.expireDate !== current.expireDate ||
      previous.gazetteNumber !== current.gazetteNumber ||
      previous.documentStatus !== current.documentStatus ||
      previous.sourceUrl !== current.sourceUrl
    );
  }

  private isSectionFieldChanged(previous: SectionInfo, current: SectionInfo): boolean {
    return (
      previous.sectionNumber !== current.sectionNumber ||
      previous.title !== current.title ||
      previous.effectiveFrom !== current.effectiveFrom ||
      previous.effectiveTo !== current.effectiveTo ||
      previous.orderIndex !== current.orderIndex
    );
  }

  private isArticleFieldChanged(previous: ArticleInfo, current: ArticleInfo): boolean {
    return (
      previous.articleNumber !== current.articleNumber ||
      previous.title !== current.title ||
      previous.content !== current.content ||
      previous.effectiveFrom !== current.effectiveFrom ||
      previous.effectiveTo !== current.effectiveTo ||
      previous.orderIndex !== current.orderIndex
    );
  }

  private isClauseFieldChanged(previous: ClauseInfo, current: ClauseInfo): boolean {
    return (
      previous.clauseNumber !== current.clauseNumber ||
      previous.content !== current.content ||
      previous.effectiveFrom !== current.effectiveFrom ||
      previous.effectiveTo !== current.effectiveTo ||
      previous.orderIndex !== current.orderIndex
    );
  }

  private flattenArticles(chapters: ChapterInfo[]): ArticleInfo[] {
    const result: ArticleInfo[] = [];
    chapters.forEach((chapter) => {
      chapter.sections.forEach((section) => {
        section.articles.forEach((article) => result.push(article));
      });
    });
    return result;
  }

  private findById<T extends { id: number }>(items: T[], id: number): T | undefined {
    return items.find((item) => item.id === id);
  }

  private cloneDocument(document: DocumentInfo): DocumentInfo {
    return JSON.parse(JSON.stringify(document)) as DocumentInfo;
  }

  private applyEffectiveDateFallback(document: DocumentInfo): DocumentInfo {
    const next = this.cloneDocument(document);

    this.fillMissingEffectiveRange(next.chapters, (item) => item.effectiveFrom, (item) => item.effectiveTo, (item, value) => {
      item.effectiveFrom = value;
    }, (item, value) => {
      item.effectiveTo = value;
    });

    next.chapters.forEach((chapter) => {
      this.fillMissingEffectiveRange(chapter.sections, (item) => item.effectiveFrom, (item) => item.effectiveTo, (item, value) => {
        item.effectiveFrom = value;
      }, (item, value) => {
        item.effectiveTo = value;
      });

      chapter.sections.forEach((section) => {
        this.fillMissingEffectiveRange(section.articles, (item) => item.effectiveFrom, (item) => item.effectiveTo, (item, value) => {
          item.effectiveFrom = value;
        }, (item, value) => {
          item.effectiveTo = value;
        });

        section.articles.forEach((article) => {
          this.fillMissingEffectiveRange(article.clauses, (item) => item.effectiveFrom, (item) => item.effectiveTo, (item, value) => {
            item.effectiveFrom = value;
          }, (item, value) => {
            item.effectiveTo = value;
          });
        });
      });
    });

    return next;
  }

  private fillMissingEffectiveRange<T>(
    items: T[],
    getFrom: (item: T) => string,
    getTo: (item: T) => string,
    setFrom: (item: T, value: string) => void,
    setTo: (item: T, value: string) => void
  ): void {
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!getFrom(item)) {
        const fallbackFrom = this.findSiblingValue(items, index, getFrom);
        if (fallbackFrom) {
          setFrom(item, fallbackFrom);
        }
      }

      if (!getTo(item)) {
        const fallbackTo = this.findSiblingValue(items, index, getTo);
        if (fallbackTo) {
          setTo(item, fallbackTo);
        }
      }
    }
  }

  private findSiblingValue<T>(items: T[], index: number, picker: (item: T) => string): string {
    for (let left = index - 1; left >= 0; left -= 1) {
      const value = picker(items[left]);
      if (value) return value;
    }

    for (let right = index + 1; right < items.length; right += 1) {
      const value = picker(items[right]);
      if (value) return value;
    }

    return '';
  }

  private ensureNodeEffectiveRange(node: FlatTreeNode): void {
    if (!this.isEditMode) return;

    const currentFrom = this.getNodeEffectiveFrom(node);
    const currentTo = this.getNodeEffectiveTo(node);

    if (!currentFrom) {
      const fallbackFrom = this.resolveNodeEffectiveFallback(node, 'effectiveFrom');
      if (fallbackFrom) {
        this.updateNodeField(node, 'effectiveFrom', fallbackFrom);
      }
    }

    if (!currentTo) {
      const fallbackTo = this.resolveNodeEffectiveFallback(node, 'effectiveTo');
      if (fallbackTo) {
        this.updateNodeField(node, 'effectiveTo', fallbackTo);
      }
    }
  }

  private resolveNodeEffectiveFallback(node: FlatTreeNode, field: 'effectiveFrom' | 'effectiveTo'): string {
    const document = this.documentStateService.getDocumentSnapshot();
    if (!document) return '';

    const siblingValue = this.findSiblingEffectiveValue(document, node, field);
    if (siblingValue) return siblingValue;

    if (field === 'effectiveFrom') {
      return document.effectiveDate || document.issueDate || '';
    }

    return document.expireDate || document.effectiveDate || document.issueDate || '';
  }

  private findSiblingEffectiveValue(
    document: DocumentInfo,
    node: FlatTreeNode,
    field: 'effectiveFrom' | 'effectiveTo'
  ): string {
    if (node.type === 'chapter') {
      return this.pickSiblingValue(document.chapters, node.sourcePath.chapterIndex, field);
    }

    if (node.type === 'section') {
      const sections = document.chapters[node.sourcePath.chapterIndex]?.sections || [];
      return this.pickSiblingValue(sections, node.sourcePath.sectionIndex ?? -1, field);
    }

    if (node.type === 'article') {
      const articles =
        document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.articles || [];
      return this.pickSiblingValue(articles, node.sourcePath.articleIndex ?? -1, field);
    }

    const clauses =
      document.chapters[node.sourcePath.chapterIndex]?.sections[node.sourcePath.sectionIndex ?? -1]?.articles[
        node.sourcePath.articleIndex ?? -1
      ]?.clauses || [];
    return this.pickSiblingValue(clauses, node.sourcePath.clauseIndex ?? -1, field);
  }

  private pickSiblingValue<T extends { effectiveFrom: string; effectiveTo: string }>(
    items: T[],
    currentIndex: number,
    field: 'effectiveFrom' | 'effectiveTo'
  ): string {
    if (currentIndex < 0 || currentIndex >= items.length) return '';

    for (let left = currentIndex - 1; left >= 0; left -= 1) {
      const value = items[left]?.[field];
      if (value) return value;
    }

    for (let right = currentIndex + 1; right < items.length; right += 1) {
      const value = items[right]?.[field];
      if (value) return value;
    }

    return '';
  }

  private toEditChapterRequest(chapter: ChapterInfo): EditLegalChapterRequest {
    return {
      ...(chapter.id > 0 ? { id: chapter.id } : {}),
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
      summary: chapter.summary,
      orderIndex: chapter.orderIndex,
      effectiveFrom: chapter.effectiveFrom,
      effectiveTo: chapter.effectiveTo,
    };
  }

  private toEditDocumentRequest(document: DocumentInfo): EditLegalDocumentRequest {
    return {
      id: document.id,
      documentCode: document.documentCode,
      documentType: document.documentType,
      title: document.title,
      issuingBody: document.issuingBody,
      issueDate: document.issueDate,
      effectiveDate: document.effectiveDate,
      expireDate: document.expireDate,
      gazetteNumber: document.gazetteNumber,
      documentStatus: document.documentStatus,
      sourceUrl: document.sourceUrl,
    };
  }

  private toEditSectionRequest(section: SectionInfo): EditLegalSectionRequest {
    return {
      ...(section.id > 0 ? { id: section.id } : {}),
      sectionNumber: section.sectionNumber,
      title: section.title,
      orderIndex: section.orderIndex,
      effectiveFrom: section.effectiveFrom,
      effectiveTo: section.effectiveTo,
    };
  }

  private toEditArticleRequest(article: ArticleInfo): EditLegalArticleRequest {
    return {
      ...(article.id > 0 ? { id: article.id } : {}),
      articleNumber: article.articleNumber,
      title: article.title,
      content: article.content,
      effectiveFrom: article.effectiveFrom,
      effectiveTo: article.effectiveTo,
      orderIndex: article.orderIndex,
    };
  }

  private toEditClauseRequest(clause: ClauseInfo): EditLegalClauseRequest {
    return {
      ...(clause.id > 0 ? { id: clause.id } : {}),
      clauseNumber: clause.clauseNumber,
      content: clause.content,
      effectiveFrom: clause.effectiveFrom,
      effectiveTo: clause.effectiveTo,
      orderIndex: clause.orderIndex,
    };
  }

  private looksLikeHtml(value: string): boolean {
    return /<[^>]+>/.test(value);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
