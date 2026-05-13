import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ArticleInfo,
  ChapterInfo,
  ClauseInfo,
  ArticleRequest,
  ChapterRequest,
  CreateDocumentRequest,
  DocumentInfo,
  SectionRequest,
  ClauseRequest,
  SectionInfo,
} from '@features/models/legal-document.model';
import { DocumentStatus, DocumentType } from '@shared/enums/document.enum';
import { Store } from '@ngrx/store';
import { ToastService } from '@shared/components/toast/toast.service';
import {
  BehaviorSubject,
  Observable,
  Subscription,
  combineLatest,
  map,
  take,
} from 'rxjs';
import {
  DocumentStateService,
  FlatTreeNode,
  InsertDirection,
  TreeNodeType,
  ValidationIssue,
} from '../services/document-state.service';
import * as CreateLegalDocumentActions from '../store/create-legal-document.action';
import {
  selectCanRedo,
  selectCanUndo,
  selectCreatedDocument,
  selectHistoryCurrentDocument,
  selectIsCancellingOcr,
  selectIsCreatingDocument,
  selectIsParsingDocument,
  selectParseError,
  selectParseJobCreated,
  selectParseJobStatus,
  selectNodeIssueCount,
  selectParsedDocument,
  selectValidationIssues,
} from '../store/create-legal-document.selector';
import {
  ArrowLeft,
  LUCIDE_ICONS,
  LucideAngularModule,
  LucideIconProvider,
} from 'lucide-angular';
import { Router } from '@angular/router';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import { OcrJobStatus } from '@shared/enums/orc-job-status.enum';
import { LocalStorageEnum } from '@shared/enums/local-storage.enum';

type MetadataFieldKey =
  | 'documentCode'
  | 'documentType'
  | 'title'
  | 'issuingBody'
  | 'issueDate'
  | 'effectiveDate'
  | 'expireDate';

@Component({
  selector: 'app-create-legal-document',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    LucideAngularModule,
    CustomDropdownComponent,
    EditorModule,
  ],
  templateUrl: './create-legal-document.component.html',
  styleUrl: './create-legal-document.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        ArrowLeft,
      }),
    },
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
  ],
})
export class CreateLegalDocumentComponent implements OnInit, OnDestroy {
  @ViewChild('treeContainer')
  private treeContainerRef?: ElementRef<HTMLDivElement>;
  @ViewChild('fileInput') private fileInputRef?: ElementRef<HTMLInputElement>;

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

  readonly flatNodes$: Observable<FlatTreeNode[]>;
  readonly document$: Observable<DocumentInfo | null>;
  readonly selectedKey$: Observable<string | null>;
  readonly selectedNode$: Observable<FlatTreeNode | null>;
  readonly canUndo$: Observable<boolean>;
  readonly canRedo$: Observable<boolean>;
  readonly defaultDocumentTypeLabel = 'Luật';
  readonly tinyEditorInit = {
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'lists link table code autoresize',
    toolbar:
      'undo redo | bold italic underline | bullist numlist | table | link | code',
    menubar: false,
    branding: false,
    min_height: 180,
    autoresize_bottom_margin: 10,
    content_style: 'body { font-family: Inter, sans-serif; font-size: 14px; }',
  };

  selectedDocumentTypeLabel = this.defaultDocumentTypeLabel;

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
    | 'sourceUrl'
  > = {
    documentCode: '',
    documentType: DocumentType.LAW,
    title: '',
    issuingBody: '',
    issueDate: '',
    effectiveDate: '',
    expireDate: '',
    gazetteNumber: '',
    sourceUrl: '',
  };

  selectedIssues: ValidationIssue[] = [];
  metadataFieldErrors: Partial<Record<MetadataFieldKey, string>> = {};
  nodeIssueCount: Record<string, number> = {};
  flatNodes: FlatTreeNode[] = [];

  fileName = 'Chưa chọn file';
  fileType: string = '';
  isParsing = false;
  isCreating = false;
  draggingNodeKey: string | null = null;
  inlineEditingNodeKey: string | null = null;
  inlineEditingField: 'title' | 'content' | null = null;
  inlineEditingValue = '';
  isQuickActionCollapsed = false;
  isPdfParseFlow = false;
  isOcrJobActive = false;
  isCancellingOcr = false;
  pdfParseProgress = 0;
  pdfParseStatusLabel = '';
  pdfProcessedPages = 0;
  pdfTotalPages = 0;
  activeOcrJobId: number | null = null;

  private selectedFile: File | null = null;
  private currentFlatNodes: FlatTreeNode[] = [];
  private readonly selectedNodeKeySubject = new BehaviorSubject<string | null>(
    null,
  );
  private readonly subscriptions = new Subscription();

  constructor(
    private readonly documentStateService: DocumentStateService,
    private readonly store: Store,
    private readonly toastService: ToastService,
    private readonly router: Router,
  ) {
    this.flatNodes$ = this.documentStateService.flatNodes$;
    this.document$ = this.documentStateService.document$;
    this.canUndo$ = this.store.select(selectCanUndo);
    this.canRedo$ = this.store.select(selectCanRedo);
    this.selectedKey$ = this.selectedNodeKeySubject.asObservable();
    this.selectedNode$ = combineLatest([
      this.flatNodes$,
      this.selectedKey$,
    ]).pipe(
      map(([nodes, key]) => nodes.find((node) => node.key === key) ?? null),
    );

    this.subscriptions.add(
      this.selectedKey$.subscribe((key) => (this.selectedKey = key)),
    );
    this.subscriptions.add(
      this.selectedNode$.subscribe((node) => (this.selectedNode = node)),
    );
  }

  ngOnInit(): void {
    this.resetCreateScreenState();

    this.subscriptions.add(
      this.flatNodes$.subscribe((nodes) => {
        this.currentFlatNodes = nodes;
        this.flatNodes = nodes;
      }),
    );

    this.subscriptions.add(
      this.store.select(selectIsParsingDocument).subscribe((value) => {
        this.isParsing = value;
      }),
    );

    this.subscriptions.add(
      this.store.select(selectIsCreatingDocument).subscribe((value) => {
        this.isCreating = value;
      }),
    );

    this.subscriptions.add(
      this.store.select(selectIsCancellingOcr).subscribe((value) => {
        this.isCancellingOcr = value;
      }),
    );

    this.subscriptions.add(
      this.store.select(selectValidationIssues).subscribe((issues) => {
        this.selectedIssues = issues;
        this.metadataFieldErrors = this.mapMetadataFieldErrors(issues);
      }),
    );

    this.subscriptions.add(
      this.store.select(selectNodeIssueCount).subscribe((nodeIssueCount) => {
        this.nodeIssueCount = nodeIssueCount;
      }),
    );

    this.subscriptions.add(
      this.store.select(selectParsedDocument).subscribe((parsed) => {
        if (!parsed) return;
        this.documentStateService.setDocument(parsed);
        this.metadata = this.pickMetadata(parsed);
        this.selectedDocumentTypeLabel = this.getDocumentTypeLabel(
          this.metadata.documentType,
        );
        this.selectFirstChapter(parsed);
        if (this.isPdfParseFlow || this.isOcrJobActive) {
          this.pdfParseProgress = 100;
          this.pdfParseStatusLabel = 'Hoàn tất phân tích PDF.';
          this.isPdfParseFlow = false;
          this.isOcrJobActive = false;
          this.activeOcrJobId = null;
          this.clearOcrJobTracking();
        }
      }),
    );

    this.subscriptions.add(
      this.store.select(selectCreatedDocument).subscribe((created) => {
        if (!created) return;
        this.documentStateService.setDocument(created);
        this.metadata = this.pickMetadata(created);
        this.selectedDocumentTypeLabel = this.getDocumentTypeLabel(
          this.metadata.documentType,
        );
        this.selectFirstChapter(created);
      }),
    );

    this.subscriptions.add(
      this.store.select(selectParseJobCreated).subscribe((jobCreated) => {
        if (!this.isPdfParseFlow || !jobCreated) return;
        this.isOcrJobActive = true;
        this.activeOcrJobId = jobCreated.id;
        this.persistOcrJobTracking(jobCreated.id, jobCreated.status);
        this.pdfParseStatusLabel = `Đã tạo tiến trình đọc file PDF #${jobCreated.id}. Đang chờ xử lý...`;
      }),
    );

    this.subscriptions.add(
      this.store.select(selectParseJobStatus).subscribe((jobStatus) => {
        if (!this.isPdfParseFlow || !jobStatus) return;
        if (this.activeOcrJobId && jobStatus.id !== this.activeOcrJobId) return;

        this.pdfParseProgress = Math.max(
          0,
          Math.min(100, jobStatus.progress ?? 0),
        );
        this.pdfProcessedPages = Math.max(0, jobStatus.processedPages ?? 0);
        this.pdfTotalPages = Math.max(0, jobStatus.totalPages ?? 0);
        this.persistOcrJobTracking(jobStatus.id, jobStatus.status);

        if (jobStatus.status === OcrJobStatus.PENDING) {
          this.isOcrJobActive = true;
          this.pdfParseStatusLabel = 'Tiến trình đang chờ tài nguyên...';
          return;
        }

        if (jobStatus.status === OcrJobStatus.RUNNING) {
          this.isOcrJobActive = true;
          this.pdfParseStatusLabel = 'Đang xử lý và dựng cây văn bản...';
          return;
        }

        if (jobStatus.status === OcrJobStatus.DONE) {
          this.isOcrJobActive = true;
          this.pdfParseProgress = 100;
          this.pdfParseStatusLabel =
            'Tiến trình hoàn tất. Đang lấy dữ liệu kết quả...';
          return;
        }

        if (jobStatus.status === OcrJobStatus.CANCELLED) {
          this.isPdfParseFlow = false;
          this.isOcrJobActive = false;
          this.activeOcrJobId = null;
          this.clearOcrJobTracking();
          this.pdfParseStatusLabel =
            jobStatus.errorMessage || 'Tiến trình OCR đã được hủy.';
          return;
        }

        this.isPdfParseFlow = false;
        this.isOcrJobActive = false;
        this.activeOcrJobId = null;
        this.clearOcrJobTracking();
        this.pdfParseStatusLabel =
          jobStatus.errorMessage || 'Tiến trình xử lý thất bại.';
      }),
    );

    this.subscriptions.add(
      this.store.select(selectParseError).subscribe((parseError) => {
        if (!this.isPdfParseFlow || !parseError) return;
        this.isPdfParseFlow = false;
        this.isOcrJobActive = false;
        this.activeOcrJobId = null;
        this.clearOcrJobTracking();
        this.pdfParseStatusLabel = parseError;
      }),
    );

    this.resumeOcrJobFromLocalStorage();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.resetCreateScreenState();
  }

  onFilePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = input.files?.[0];
    if (!picked) {
      return;
    }
    this.selectedFile = picked;
    this.fileName = picked.name;
    this.fileType = picked.type;
    console.log('Selected file:', this.selectedFile);
    console.log('File type:', this.fileType);
  }

  parseFromApi(): void {
    if (this.isOcrJobActive) {
      this.toastService.warning(
        'Đang có OCR job xử lý. Vui lòng chờ hoàn tất trước khi parse file khác.',
      );
      return;
    }

    if (!this.selectedFile) {
      this.toastService.warning('Vui lòng chọn file .docx trước khi parse.');
      return;
    }

    this.resetEditorTreeForParse();

    // kiểm tra định dạng file
    if (
      this.fileType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      this.fileName.toLowerCase().endsWith('.docx')
    ) {
      this.isPdfParseFlow = false;
      this.pdfParseProgress = 0;
      this.pdfParseStatusLabel = '';
      this.pdfProcessedPages = 0;
      this.pdfTotalPages = 0;
      this.store.dispatch(
        CreateLegalDocumentActions.parseDocumentToTree({
          payload: this.selectedFile,
        }),
      );
    } else if (
      this.fileType === 'application/pdf' ||
      this.fileName.toLowerCase().endsWith('.pdf')
    ) {
      this.isPdfParseFlow = true;
      this.isOcrJobActive = true;
      this.activeOcrJobId = null;
      this.pdfParseProgress = 0;
      this.pdfParseStatusLabel =
        'Đang tải file PDF và khởi tạo tiến trình đọc file...';
      this.pdfProcessedPages = 0;
      this.pdfTotalPages = 0;
      this.store.dispatch(
        CreateLegalDocumentActions.parseDocumentToTreeAsync({
          payload: this.selectedFile,
        }),
      );
    } else {
      this.toastService.warning(
        'Định dạng file không hợp lệ. Vui lòng chọn file .docx hoặc .pdf.',
      );
    }

    this.store.dispatch(CreateLegalDocumentActions.clearValidationIssues());
    this.store.dispatch(CreateLegalDocumentActions.clearHistory());
    this.store.dispatch(CreateLegalDocumentActions.clearTreeOperationAudit());
  }

  createDocument(): void {
    const snapshot = this.documentStateService.getDocumentSnapshot();
    if (!snapshot) {
      this.toastService.warning('Chưa có dữ liệu tree để tạo văn bản.');
      return;
    }

    if (!this.hasMinimumTreeStructure(snapshot)) {
      this.toastService.warning(
        'Cấu trúc văn bản chưa hợp lệ. Cần tối thiểu có Điều và Khoản',
      );
      return;
    }

    const issues = this.documentStateService.validateMetadataOnly();
    if (issues.length > 0) {
      this.store.dispatch(
        CreateLegalDocumentActions.setValidationIssues({ issues }),
      );
      this.toastService.warning(
        'Vui lòng hoàn thiện đầy đủ thông tin bắt buộc trước khi tạo văn bản.',
      );
      return;
    }

    const payload = this.toCreateDocumentRequest(snapshot);
    this.store.dispatch(CreateLegalDocumentActions.createDocument({ payload }));
  }

  clearForNewDocument(): void {
    this.resetCreateScreenState();
    const input = this.fileInputRef?.nativeElement;
    if (input) {
      input.value = '';
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleQuickActionDock(): void {
    this.isQuickActionCollapsed = !this.isQuickActionCollapsed;
  }

  cancelOcrJob(): void {
    if (!this.activeOcrJobId || this.isCancellingOcr) {
      return;
    }

    this.store.dispatch(
      CreateLegalDocumentActions.cancelAsyncParseJob({
        jobId: this.activeOcrJobId,
      }),
    );
  }

  onDrop(event: CdkDragDrop<FlatTreeNode[]>): void {
    if (event.previousIndex === event.currentIndex) return;

    const allNodes = event.container.data as FlatTreeNode[];
    if (!allNodes || allNodes.length === 0) return;

    const fromNode =
      allNodes[event.previousIndex] ?? (event.item.data as FlatTreeNode);
    const toNode =
      allNodes[event.currentIndex] ?? this.currentFlatNodes[event.currentIndex];
    if (!fromNode || !toNode) return;

    const movedNodeId = fromNode.id;
    const movedNodeType = fromNode.type;

    const sameType = fromNode.type === toNode.type;
    const sameParent = fromNode.parentKey === toNode.parentKey;

    if (sameType && sameParent) {
      this.executeWithHistory(
        () => {
          const result = this.documentStateService.reorderByNodeKeys(
            fromNode.key,
            toNode.key,
          );
          if (!result.success) {
            if (result.reason) {
              this.toastService.warning(result.reason);
            }
            throw new Error('REORDER_REJECTED');
          }
        },
        () => {
          this.store.dispatch(
            CreateLegalDocumentActions.nodeReordered({
              detail: `Sắp xếp lại ${fromNode.type} trong parent ${fromNode.parentKey || 'ROOT'}.`,
            }),
          );
        },
      );
      this.documentStateService.expandAll();
      this.focusMovedNode(movedNodeId, movedNodeType);
      return;
    }

    this.executeWithHistory(
      () => {
        const result = this.documentStateService.moveNodeCrossParent(
          fromNode.key,
          toNode.key,
        );
        if (!result.success && result.reason) {
          this.toastService.warning(result.reason);
          throw new Error('CROSS_PARENT_MOVE_REJECTED');
        }
      },
      () => {
        this.store.dispatch(
          CreateLegalDocumentActions.nodeMoved({
            detail: `Move ${fromNode.type} từ ${fromNode.key} sang vùng ${toNode.key}.`,
          }),
        );
      },
    );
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
    this.store.dispatch(CreateLegalDocumentActions.undoDocumentChange());
    this.store.dispatch(
      CreateLegalDocumentActions.undoApplied({
        detail: 'Undo thao tác chỉnh sửa cây.',
      }),
    );
    this.store
      .select(selectHistoryCurrentDocument)
      .pipe(take(1))
      .subscribe((doc) => {
        if (!doc) return;
        this.documentStateService.setDocument(doc);
        this.revalidateIfNeeded();
      });
  }

  redo(): void {
    this.store.dispatch(CreateLegalDocumentActions.redoDocumentChange());
    this.store.dispatch(
      CreateLegalDocumentActions.redoApplied({
        detail: 'Redo thao tác chỉnh sửa cây.',
      }),
    );
    this.store
      .select(selectHistoryCurrentDocument)
      .pipe(take(1))
      .subscribe((doc) => {
        if (!doc) return;
        this.documentStateService.setDocument(doc);
        this.revalidateIfNeeded();
      });
  }

  onSelectNode(node: FlatTreeNode): void {
    this.selectedNodeKeySubject.next(node.key);
  }

  toggleNode(node: FlatTreeNode): void {
    if (!node.isExpandable) return;
    this.documentStateService.toggleNode(node.key);
  }

  updateNodeField(node: FlatTreeNode, fieldName: string, value: string): void {
    this.executeWithHistory(
      () => {
        this.documentStateService.updateInlineField(node.key, fieldName, value);
      },
      () => {
        this.store.dispatch(
          CreateLegalDocumentActions.nodeUpdated({
            detail: `Cập nhật ${fieldName} tại node ${node.key}.`,
          }),
        );
      },
    );
  }

  addSibling(node: FlatTreeNode): void {
    this.addNodeInline(node, 'after');
  }

  addChild(node: FlatTreeNode): void {
    this.addNodeInline(node, 'inside');
  }

  addChapterSection(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'inside', 'section');
  }

  addChapterArticle(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    this.addNodeInline(node, 'inside', 'article');
  }

  deleteSelected(node: FlatTreeNode): void {
    this.executeWithHistory(
      () => {
        this.documentStateService.deleteNode(node.key);
        this.selectedNodeKeySubject.next(null);
      },
      () => {
        this.store.dispatch(
          CreateLegalDocumentActions.nodeDeleted({
            detail: `Xóa node ${node.key} và toàn bộ node con.`,
          }),
        );
      },
    );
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
    this.deleteSelected(node);
  }

  canAddInside(node: FlatTreeNode): boolean {
    return !!this.getDefaultChildType(node);
  }

  startInlineEdit(
    node: FlatTreeNode,
    field: 'title' | 'content',
    event?: Event,
  ): void {
    event?.stopPropagation();
    this.onSelectNode(node);

    if (
      field === 'title' &&
      (node.type === 'clause' || node.type === 'point')
    ) {
      return;
    }

    if (field === 'content' && !this.canEditContent(node)) {
      return;
    }

    this.inlineEditingNodeKey = node.key;
    this.inlineEditingField = field;
    this.inlineEditingValue =
      field === 'title'
        ? this.getEditableTitle(node)
        : this.getEditableContent(node);
    this.focusInlineEditor(node.key, field);
  }

  isInlineEditing(node: FlatTreeNode, field: 'title' | 'content'): boolean {
    return (
      this.inlineEditingNodeKey === node.key &&
      this.inlineEditingField === field
    );
  }

  commitInlineEdit(node: FlatTreeNode, event?: Event): void {
    event?.stopPropagation();
    if (this.inlineEditingNodeKey !== node.key || !this.inlineEditingField)
      return;

    const field = this.inlineEditingField;
    const value = this.inlineEditingValue;
    const nodeField =
      field === 'title' ? 'title' : this.getContentFieldName(node);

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

  expandAll(): void {
    this.documentStateService.expandAll();
  }

  collapseAll(): void {
    this.documentStateService.collapseAll();
  }

  syncMetadata(): void {
    this.executeWithHistory(
      () => {
        this.documentStateService.patchDocumentMetadata(this.metadata);
      },
      () => {
        this.store.dispatch(
          CreateLegalDocumentActions.metadataUpdated({
            detail: 'Cập nhật metadata văn bản.',
          }),
        );
      },
    );
  }

  onDocumentTypeChange(event: { label: string; value: string }): void {
    this.selectedDocumentTypeLabel =
      event.label || this.defaultDocumentTypeLabel;
    this.metadata.documentType = event.value as DocumentType;
    this.syncMetadata();
  }

  saveDraft(): void {
    const draft = this.documentStateService.saveDraftPayload();
    if (!draft) {
      this.toastService.warning('Chưa có dữ liệu parse để lưu nháp.');
      return;
    }

    this.toastService.success(
      `Đã tạo payload lưu nháp với ${draft.chapters.length} chương.`,
    );
  }

  issueCountForNode(nodeKey: string): number {
    return this.nodeIssueCount[nodeKey] || 0;
  }

  getNodeTypeLabel(type: FlatTreeNode['type']): string {
    if (type === 'chapter') return 'Chương';
    if (type === 'section') return 'Mục';
    if (type === 'article') return 'Điều';
    if (type === 'clause') return 'Khoản';
    return 'điểm';
  }

  /**
   * Trả về chuỗi đường dẫn đầy đủ cho node: Chương 1, Mục 2, Điều 5, Khoản 1, điểm a
   */
  getNodeFullPathLabel(node: FlatTreeNode): string {
    if (!node || !this.flatNodes) return '';
    const path: string[] = [];
    let current: FlatTreeNode | undefined = node;
    const doc = this.documentStateService.getDocumentSnapshot();
    while (current) {
      if (current.type === 'chapter') {
        const num = current.sourcePath.chapterIndex + 1;
        path.unshift(`Chương ${num}`);
        break;
      } else if (current.type === 'section') {
        const num = (current.sourcePath.sectionIndex ?? 0) + 1;
        path.unshift(`Mục ${num}`);
        current = this.flatNodes.find(
          (n) =>
            n.type === 'chapter' &&
            n.sourcePath.chapterIndex === current!.sourcePath.chapterIndex,
        );
      } else if (current.type === 'article') {
        const num = (current.sourcePath.articleIndex ?? 0) + 1;
        path.unshift(`Điều ${num}`);
        // Điều có thể nằm trực tiếp trong Chương (không có Mục)
        let parent: FlatTreeNode | undefined = undefined;
        if (typeof current.sourcePath.sectionIndex === 'number') {
          parent = this.flatNodes.find(
            (n) =>
              n.type === 'section' &&
              n.sourcePath.chapterIndex === current!.sourcePath.chapterIndex &&
              n.sourcePath.sectionIndex === current!.sourcePath.sectionIndex,
          );
        }
        if (!parent) {
          parent = this.flatNodes.find(
            (n) =>
              n.type === 'chapter' &&
              n.sourcePath.chapterIndex === current!.sourcePath.chapterIndex,
          );
        }
        current = parent;
      } else if (current.type === 'clause') {
        // Khoản x (lấy clauseNumber nếu có)
        let label = '';
        if (doc) {
          const { chapterIndex, sectionIndex, articleIndex, clauseIndex } =
            current.sourcePath;
          if (
            chapterIndex !== undefined &&
            sectionIndex !== undefined &&
            articleIndex !== undefined &&
            clauseIndex !== undefined
          ) {
            const clause =
              doc.chapters[chapterIndex]?.sections[sectionIndex]?.articles[
                articleIndex
              ]?.clauses[clauseIndex];
            if (clause && clause.clauseNumber) {
              label = clause.clauseNumber;
            }
          }
        }
        path.unshift(
          `Khoản ${label || (current.sourcePath.clauseIndex ?? 0) + 1}`,
        );
        // Parent is article
        current = this.flatNodes.find(
          (n) =>
            n.type === 'article' &&
            n.sourcePath.chapterIndex === current!.sourcePath.chapterIndex &&
            n.sourcePath.sectionIndex === current!.sourcePath.sectionIndex &&
            n.sourcePath.articleIndex === current!.sourcePath.articleIndex,
        );
      } else if (current.type === 'point') {
        // Điểm x (lấy clauseNumber nếu có, phần sau dấu chấm)
        let label = '';
        let clauseLabel = '';
        if (doc) {
          const { chapterIndex, sectionIndex, articleIndex, clauseIndex } =
            current.sourcePath;
          if (
            chapterIndex !== undefined &&
            sectionIndex !== undefined &&
            articleIndex !== undefined &&
            clauseIndex !== undefined
          ) {
            const clause =
              doc.chapters[chapterIndex]?.sections[sectionIndex]?.articles[
                articleIndex
              ]?.clauses[clauseIndex];
            if (
              clause &&
              clause.clauseNumber &&
              clause.clauseNumber.includes('.')
            ) {
              clauseLabel = clause.clauseNumber.split('.')[0];
              label = clause.clauseNumber.split('.')[1];
            }
          }
        }
        path.unshift(`Khoản ${clauseLabel}, điểm ${label}`);
        // Parent is article (skip clause, as point is not a separate node in flat tree)
        current = this.flatNodes.find(
          (n) =>
            n.type === 'article' &&
            n.sourcePath.chapterIndex === current!.sourcePath.chapterIndex &&
            n.sourcePath.sectionIndex === current!.sourcePath.sectionIndex &&
            n.sourcePath.articleIndex === current!.sourcePath.articleIndex,
        );
      } else {
        break;
      }
    }
    return path.join(', ');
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

  private revalidateIfNeeded(): void {
    if (this.selectedIssues.length === 0) return;
    this.store.dispatch(
      CreateLegalDocumentActions.setValidationIssues({
        issues: this.documentStateService.validateMetadataOnly(),
      }),
    );
  }

  private addNodeInline(
    node: FlatTreeNode,
    direction: InsertDirection,
    explicitChildType?: TreeNodeType,
  ): void {
    const childType =
      direction === 'inside'
        ? (explicitChildType ?? this.getDefaultChildType(node))
        : undefined;
    if (direction === 'inside' && !childType) return;

    this.executeWithHistory(
      () => {
        this.documentStateService.addNodeRelative(
          node.key,
          direction,
          childType,
        );
        if (direction === 'inside' && !node.isExpanded && node.isExpandable) {
          this.documentStateService.toggleNode(node.key);
        }
      },
      () => {
        const actionLabel =
          direction === 'before'
            ? 'trước'
            : direction === 'after'
              ? 'sau'
              : `con kiểu ${childType}`;
        this.store.dispatch(
          CreateLegalDocumentActions.nodeAdded({
            detail: `Thêm node ${actionLabel} so với ${node.key}.`,
          }),
        );
      },
    );
  }

  private getDefaultChildType(node: FlatTreeNode): TreeNodeType | undefined {
    if (node.type === 'chapter') return 'section';
    if (node.type === 'section') return 'article';
    if (node.type === 'article') return 'clause';
    if (node.type === 'clause') return 'point';
    return undefined;
  }

  private getContentFieldName(
    node: FlatTreeNode,
  ): 'summary' | 'content' | null {
    if (node.type === 'chapter') return 'summary';
    if (
      node.type === 'article' ||
      node.type === 'clause' ||
      node.type === 'point'
    )
      return 'content';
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

      const row = container.querySelector(
        `[data-node-key="${nodeKey}"]`,
      ) as HTMLElement | null;
      if (!row) return;

      const selector =
        field === 'title' ? '.tree-inline-input' : '.tree-inline-textarea';
      const editor = row.querySelector(selector) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null;
      if (!editor) return;

      editor.focus();
      if (field === 'title') {
        editor.select();
      }
    }, 0);
  }

  private executeWithHistory(
    operation: () => void,
    onSuccessAudit?: () => void,
  ): void {
    const previous = this.documentStateService.getDocumentSnapshot();
    if (!previous) return;

    try {
      operation();
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (
        message !== 'CROSS_PARENT_MOVE_REJECTED' &&
        message !== 'REORDER_REJECTED'
      ) {
        this.toastService.error('Thao tác chỉnh sửa thất bại.');
      }
      return;
    }

    const current = this.documentStateService.getDocumentSnapshot();
    if (!current) return;

    this.store.dispatch(
      CreateLegalDocumentActions.commitDocumentChange({ previous, current }),
    );
    if (onSuccessAudit) {
      onSuccessAudit();
    }
    this.revalidateIfNeeded();
  }

  private focusMovedNode(
    nodeId: number,
    preferredType: FlatTreeNode['type'],
  ): void {
    setTimeout(() => {
      const nextKey = this.documentStateService.findNodeKeyByIdentity(
        nodeId,
        preferredType,
      );
      if (!nextKey) return;

      this.selectedNodeKeySubject.next(nextKey);
      this.scrollToNode(nextKey);
    }, 0);
  }

  private scrollToNode(nodeKey: string): void {
    const container = this.treeContainerRef?.nativeElement;
    if (!container) return;

    const row = container.querySelector(
      `[data-node-key="${nodeKey}"]`,
    ) as HTMLElement | null;
    if (!row) return;

    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  private selectFirstChapter(parsed: DocumentInfo): void {
    if (parsed.chapters.length === 0) return;

    const firstVisibleNode = this.currentFlatNodes[0];
    if (!firstVisibleNode) return;

    this.selectedNodeKeySubject.next(firstVisibleNode.key);
  }

  private pickMetadata(
    document: DocumentInfo,
  ): Pick<
    DocumentInfo,
    | 'documentCode'
    | 'documentType'
    | 'title'
    | 'issuingBody'
    | 'issueDate'
    | 'effectiveDate'
    | 'expireDate'
    | 'gazetteNumber'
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
      sourceUrl: document.sourceUrl,
    };
  }

  private toCreateDocumentRequest(
    document: DocumentInfo,
  ): CreateDocumentRequest {
    const hasRealChapter = this.hasRealChapter(document);

    return {
      documentCode: document.documentCode,
      documentType: document.documentType,
      title: document.title,
      issuingBody: document.issuingBody,
      issueDate: document.issueDate,
      effectiveDate: document.effectiveDate,
      expireDate: document.expireDate,
      gazetteNumber: document.gazetteNumber,
      sourceUrl: document.sourceUrl,
      chapters: hasRealChapter
        ? document.chapters.map((chapter) => this.mapChapter(chapter))
        : null,
      articles: hasRealChapter ? null : this.extractRootArticles(document),
    };
  }

  private mapChapter(chapter: ChapterInfo): ChapterRequest {
    const rawChapter = chapter as unknown as {
      chapterNumber: number | null;
      title: string | null;
      summary: string | null;
    };

    return {
      // Keep dummy chapter fields as null when backend parse tree returned no real chapter.
      chapterNumber: rawChapter.chapterNumber as unknown as number,
      title: rawChapter.title as unknown as string,
      summary: rawChapter.summary as unknown as string,
      effectiveFrom: chapter.effectiveFrom,
      effectiveTo: chapter.effectiveTo,
      orderIndex: chapter.orderIndex,
      sections: chapter.sections.map((section) => this.mapSection(section)),
    };
  }

  private mapSection(section: SectionInfo): SectionRequest {
    return {
      sectionNumber: section.sectionNumber,
      title: section.title,
      effectiveFrom: section.effectiveFrom,
      effectiveTo: section.effectiveTo,
      orderIndex: section.orderIndex,
      articles: section.articles.map((article) => this.mapArticle(article)),
    };
  }

  private mapArticle(article: ArticleInfo): ArticleRequest {
    return {
      articleNumber: article.articleNumber,
      title: article.title,
      content: article.content,
      orderIndex: article.orderIndex,
      effectiveFrom: article.effectiveFrom,
      effectiveTo: article.effectiveTo,
      clauses: article.clauses.map((clause) => this.mapClause(clause)),
    };
  }

  private mapClause(clause: ClauseInfo): ClauseRequest {
    return {
      clauseNumber: clause.clauseNumber,
      content: clause.content,
      orderIndex: clause.orderIndex,
      effectiveFrom: clause.effectiveFrom,
      effectiveTo: clause.effectiveTo,
    };
  }

  private hasRealChapter(document: DocumentInfo): boolean {
    return document.chapters.some((chapter) => !this.isVirtualChapter(chapter));
  }

  private isVirtualChapter(chapter: ChapterInfo): boolean {
    return (
      chapter.chapterNumber === null &&
      chapter.title === null &&
      chapter.summary === null
    );
  }

  private extractRootArticles(document: DocumentInfo): ArticleRequest[] | null {
    const rootArticles = document.chapters.flatMap((chapter) =>
      chapter.sections.flatMap((section) =>
        section.articles.map((article) => this.mapArticle(article)),
      ),
    );

    return rootArticles.length > 0 ? rootArticles : null;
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

  goBack() {
    if (this.isOcrJobActive) {
      this.toastService.warning(
        'OCR đang xử lý. Vui lòng chờ hoàn tất trước khi rời trang.',
      );
      return;
    }
    this.router.navigate(['/admin/legal-document-management']);
  }

  private resetCreateScreenState(): void {
    this.store.dispatch(
      CreateLegalDocumentActions.resetCreateLegalDocumentState(),
    );
    this.documentStateService.resetState();
    this.selectedNodeKeySubject.next(null);
    this.selectedIssues = [];
    this.metadataFieldErrors = {};
    this.nodeIssueCount = {};
    this.flatNodes = [];
    this.currentFlatNodes = [];
    this.selectedFile = null;
    this.fileName = 'Chưa chọn file';
    this.fileType = '';
    this.isQuickActionCollapsed = false;
    this.isPdfParseFlow = false;
    this.isOcrJobActive = false;
    this.activeOcrJobId = null;
    this.pdfParseProgress = 0;
    this.pdfParseStatusLabel = '';
    this.pdfProcessedPages = 0;
    this.pdfTotalPages = 0;
    this.metadata = {
      documentCode: '',
      documentType: DocumentType.LAW,
      title: '',
      issuingBody: '',
      issueDate: '',
      effectiveDate: '',
      expireDate: '',
      gazetteNumber: '',
      sourceUrl: '',
    };
    this.selectedDocumentTypeLabel = this.getDocumentTypeLabel(
      this.metadata.documentType,
    );
  }

  private resetEditorTreeForParse(): void {
    this.documentStateService.resetState();
    this.selectedNodeKeySubject.next(null);
    this.selectedIssues = [];
    this.metadataFieldErrors = {};
    this.nodeIssueCount = {};
    this.flatNodes = [];
    this.currentFlatNodes = [];
    this.pdfParseProgress = 0;
    this.pdfProcessedPages = 0;
    this.pdfTotalPages = 0;
    if (this.isPdfParseFlow) {
      this.pdfParseStatusLabel = 'Đang tải file PDF và khởi tạo OCR job...';
    } else {
      this.pdfParseStatusLabel = '';
    }
  }

  get isButtonsDisabled(): boolean {
    return this.isOcrJobActive;
  }

  get canCancelOcrJob(): boolean {
    return (
      this.isOcrJobActive && !!this.activeOcrJobId && !this.isCancellingOcr
    );
  }

  private resumeOcrJobFromLocalStorage(): void {
    const storedJobId = this.readOcrJobIdFromLocalStorage();
    if (!storedJobId) {
      return;
    }

    const storedStatus = this.readOcrJobStatusFromLocalStorage();
    if (
      storedStatus === OcrJobStatus.DONE ||
      storedStatus === OcrJobStatus.FAILED ||
      storedStatus === OcrJobStatus.CANCELLED
    ) {
      this.clearOcrJobTracking();
      return;
    }

    this.isPdfParseFlow = true;
    this.isOcrJobActive = true;
    this.activeOcrJobId = storedJobId;
    this.pdfParseProgress = 0;
    this.pdfProcessedPages = 0;
    this.pdfTotalPages = 0;
    this.pdfParseStatusLabel = `Khôi phục tiến trình OCR job #${storedJobId}...`;
    this.store.dispatch(
      CreateLegalDocumentActions.getAsyncParseJobStatus({ jobId: storedJobId }),
    );
  }

  private persistOcrJobTracking(jobId: number, status: OcrJobStatus): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(LocalStorageEnum.OCR_PARSE_JOB_ID, String(jobId));
    localStorage.setItem(LocalStorageEnum.OCR_PARSE_JOB_STATUS, status);
  }

  private clearOcrJobTracking(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.removeItem(LocalStorageEnum.OCR_PARSE_JOB_ID);
    localStorage.removeItem(LocalStorageEnum.OCR_PARSE_JOB_STATUS);
  }

  private readOcrJobIdFromLocalStorage(): number | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const rawValue = localStorage.getItem(LocalStorageEnum.OCR_PARSE_JOB_ID);
    if (!rawValue) {
      return null;
    }

    const jobId = Number(rawValue);
    if (!Number.isFinite(jobId) || jobId <= 0) {
      return null;
    }

    return jobId;
  }

  private readOcrJobStatusFromLocalStorage(): OcrJobStatus | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const rawStatus = localStorage.getItem(
      LocalStorageEnum.OCR_PARSE_JOB_STATUS,
    );
    if (!rawStatus) {
      return null;
    }

    if ((Object.values(OcrJobStatus) as string[]).includes(rawStatus)) {
      return rawStatus as OcrJobStatus;
    }

    return null;
  }

  private mapMetadataFieldErrors(
    issues: ValidationIssue[],
  ): Partial<Record<MetadataFieldKey, string>> {
    const errors: Partial<Record<MetadataFieldKey, string>> = {};
    const rootIssues = issues.filter(
      (issue) => issue.nodeKey === 'document:root',
    );

    for (const issue of rootIssues) {
      const message = issue.message || '';

      if (message.includes('Mã văn bản') && !errors.documentCode) {
        errors.documentCode = message;
        continue;
      }

      if (message.includes('Loại văn bản') && !errors.documentType) {
        errors.documentType = message;
        continue;
      }

      if (message.includes('Tiêu đề') && !errors.title) {
        errors.title = message;
        continue;
      }

      if (message.includes('Cơ quan ban hành') && !errors.issuingBody) {
        errors.issuingBody = message;
        continue;
      }

      if (message.includes('Ngày ban hành') && !errors.issueDate) {
        errors.issueDate = message;
        continue;
      }

      if (message.includes('Ngày hiệu lực') && !errors.effectiveDate) {
        errors.effectiveDate = message;
        continue;
      }

      if (message.includes('Ngày hết hiệu lực') && !errors.expireDate) {
        errors.expireDate = message;
      }
    }

    return errors;
  }

  private hasMinimumTreeStructure(document: DocumentInfo): boolean {
    const chapters = document.chapters ?? [];

    for (const chapter of chapters) {
      const sections = chapter.sections ?? [];
      for (const section of sections) {
        const articles = section.articles ?? [];
        if (articles.length > 0) {
          return true;
        }
      }
    }

    return false;
  }

  private getDocumentTypeLabel(type: DocumentType): string {
    return (
      this.documentTypes.find((item) => item.value === type)?.label ||
      this.defaultDocumentTypeLabel
    );
  }
}
