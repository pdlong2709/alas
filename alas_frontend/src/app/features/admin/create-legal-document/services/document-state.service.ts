import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  ArticleInfo,
  ChapterInfo,
  ClauseInfo,
  DocumentInfo,
  SectionInfo,
} from '@features/models/legal-document.model';
import { DocumentStatus } from '@shared/enums/document.enum';

// Các loại node có thể xuất hiện trong cây editor.
export type TreeNodeType = 'chapter' | 'section' | 'article' | 'clause' | 'point';
// Hướng chèn node mới so với node hiện tại.
export type InsertDirection = 'before' | 'after' | 'inside';

// Dữ liệu node đã được flatten để render nhanh trên UI.
export interface FlatTreeNode {
  // Khóa duy nhất để định danh node trong cây phẳng.
  key: string;
  // ID gốc của thực thể backend (hoặc temp ID âm nếu node mới).
  id: number;
  // Loại node.
  type: TreeNodeType;
  // Độ sâu để thụt lề hiển thị.
  depth: number;
  // Key của node cha; null nếu là node gốc.
  parentKey: string | null;
  // Tiêu đề hiển thị.
  title: string;
  // Nội dung phụ (summary/content) để hiển thị dưới tiêu đề.
  subtitle?: string;
  // Node có thể mở rộng hay không.
  isExpandable: boolean;
  // Trạng thái mở rộng hiện tại.
  isExpanded: boolean;
  // Cờ hỗ trợ logic ẩn khi collapse (đang để sẵn).
  hiddenByCollapse: boolean;
  // Đánh dấu mục ảo (dummy section) nếu có.
  isDummySection?: boolean;
  // Vị trí thật của node trong document tree để thao tác mutate đúng chỗ.
  sourcePath: {
    chapterIndex: number;
    sectionIndex?: number;
    articleIndex?: number;
    clauseIndex?: number;
  };
}

export interface ValidationIssue {
  code:
    | 'CHAPTER_HAS_NO_ARTICLE'
    | 'ARTICLE_EMPTY_CONTENT'
    | 'ARTICLE_HAS_NO_CLAUSE'
    | 'DATE_OUT_OF_RANGE'
    | 'DUPLICATE_CLAUSE_NUMBER'
    | 'REQUIRED_FIELD'
    | 'INVALID_DATE';
  nodeKey: string;
  message: string;
}

export interface ClauseInputParseResult {
  isPoint: boolean;
  clauseNumber: string;
  parentClauseNumber: string | null;
  pointLabel: string | null;
}

export interface MoveGuardResult {
  success: boolean;
  reason?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AutoNumberingService {
  // Chuẩn hóa lại thứ tự/chỉ số toàn bộ document sau mỗi lần thay đổi cấu trúc.
  renumberDocument(document: DocumentInfo): DocumentInfo {
    // Clone sâu để tránh làm bẩn object đầu vào.
    const doc = deepClone(document);

    // Điều được đánh số toàn cục theo toàn văn bản.
    let globalArticleNumber = 1;
    let visibleChapterNumber = 1;
    doc.chapters.forEach((chapter, chapterIndex) => {
      const isDummyChapter = this.isDummyChapter(chapter);
      // Chương ảo phải giữ nguyên null để payload create không bị sai dữ liệu.
      if (!isDummyChapter) {
        chapter.chapterNumber = visibleChapterNumber;
        visibleChapterNumber += 1;
      }
      chapter.orderIndex = chapterIndex;

      // Mục đánh số cục bộ theo từng chương (bỏ qua mục ảo).
      let localSectionNumber = 1;
      chapter.sections.forEach((section, sectionIndex) => {
        const isDummy = this.isDummySection(section);
        if (!isDummy) {
          section.sectionNumber = localSectionNumber;
          localSectionNumber += 1;
        }
        section.orderIndex = sectionIndex;

        section.articles.forEach((article, articleIndex) => {
          // Điều đánh số toàn cục.
          article.articleNumber = globalArticleNumber;
          article.orderIndex = articleIndex;
          globalArticleNumber += 1;

          // Khoản/điểm đánh số lại theo quy tắc hiện hành.
          this.renumberClauses(article);
        });
      });
    });

    return doc;
  }

  // Đánh số lại danh sách legalClause theo logic khoản/điểm.
  private renumberClauses(article: ArticleInfo): void {
    // Số khoản hiện tại (1,2,3...).
    let currentClauseNumber = 0;
    // Số thứ tự điểm trong cùng khoản (a,b,c...).
    let pointSequence = 0;

    article.clauses.forEach((clause, clauseIndex) => {
      // Đồng bộ orderIndex theo vị trí thực.
      clause.orderIndex = clauseIndex;

      const isPoint = this.isPointNotation(clause.clauseNumber);
      if (isPoint) {
        // Nếu danh sách bắt đầu bằng điểm thì ép về khoản 1 để dữ liệu hợp lệ.
        if (currentClauseNumber <= 0) {
          currentClauseNumber = 1;
          clause.clauseNumber = `${currentClauseNumber}`;
          pointSequence = 0;
          return;
        }

        // Điểm được đánh số dạng "n.a", "n.b"...
        pointSequence += 1;
        clause.clauseNumber = `${currentClauseNumber}.${this.toPointLabel(pointSequence)}`;
        return;
      }

      // Khoản mới thì tăng số khoản và reset chuỗi điểm.
      currentClauseNumber += 1;
      pointSequence = 0;
      clause.clauseNumber = `${currentClauseNumber}`;
    });
  }

  // Kiểm tra chuỗi có phải notation của điểm hay không (vd: 2.a).
  private isPointNotation(value: string | null | undefined): boolean {
    if (!value) return false;
    return /^\s*\d+\.[^\s.]+\s*$/u.test(value);
  }

  // Chuyển số 1->a, 2->b ... theo bảng chữ cái điểm VN (23 chữ, có đ).
  private toPointLabel(index: number): string {
    const alphabet = [
      'a', 'b', 'c', 'd', 'đ', 'e', 'g', 'h', 'i', 'k', 'l', 'm',
      'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'x', 'y',
    ];
    const base = alphabet.length;
    if (index <= 0) return alphabet[0];

    let current = index;
    let label = '';

    while (current > 0) {
      current -= 1;
      label = alphabet[current % base] + label;
      current = Math.floor(current / base);
    }

    return label;
  }

  // Xác định mục ảo: sectionNumber null hoặc title rỗng nhưng có article.
  private isDummySection(section: SectionInfo): boolean {
    const sectionNumber = section.sectionNumber as unknown as number | null;
    const hasBlankTitle = !safeString(section.title).trim();
    return sectionNumber === null || (hasBlankTitle && section.articles.length > 0);
  }

  // Xác định chương ảo: chapterNumber null và không có title/summary.
  private isDummyChapter(chapter: ChapterInfo): boolean {
    const chapterNumber = (chapter as unknown as { chapterNumber: number | null }).chapterNumber;
    const title = (chapter as unknown as { title: string | null }).title;
    const summary = (chapter as unknown as { summary: string | null }).summary;
    return chapterNumber === null && title == null && summary == null;
  }
}

@Injectable({
  providedIn: 'root',
})
export class DocumentStateService {
  // Subject giữ document tree gốc.
  private readonly documentSubject = new BehaviorSubject<DocumentInfo | null>(null);
  // Subject giữ danh sách node phẳng để render ở UI.
  private readonly flatNodesSubject = new BehaviorSubject<FlatTreeNode[]>([]);
  // Subject lưu danh sách key đang expand.
  private readonly expandedKeysSubject = new BehaviorSubject<Set<string>>(new Set());
  // Subject cho feature chọn nhiều điều (group/ungroup).
  private readonly selectedArticleKeysSubject = new BehaviorSubject<Set<string>>(new Set());
  // Cờ undo/redo cho UI.
  private readonly canUndoSubject = new BehaviorSubject<boolean>(false);
  private readonly canRedoSubject = new BehaviorSubject<boolean>(false);

  // Stack lịch sử lùi/tiến.
  private historyPast: DocumentInfo[] = [];
  private historyFuture: DocumentInfo[] = [];

  readonly document$ = this.documentSubject.asObservable();
  readonly flatNodes$ = this.flatNodesSubject.asObservable();
  readonly expandedKeys$ = this.expandedKeysSubject.asObservable();
  readonly selectedArticleKeys$ = this.selectedArticleKeysSubject.asObservable();
  readonly canUndo$ = this.canUndoSubject.asObservable();
  readonly canRedo$ = this.canRedoSubject.asObservable();

  // Seed ID âm cho node mới tạo cục bộ.
  private tempIdSeed = -1;
  // Track clause keys that have been initialized as expandable to avoid auto-reopen after user collapse.
  private initializedExpandableClauseKeys = new Set<string>();

  constructor(private readonly autoNumberingService: AutoNumberingService) {}

  // Set document đầu vào, normalize + renumber + reset history + build flat nodes.
  setDocument(document: DocumentInfo): void {
    const prepared = this.normalizeIncomingDocument(document);
    const normalized = this.autoNumberingService.renumberDocument(prepared);
    this.historyPast = [];
    this.historyFuture = [];
    this.updateHistoryFlags();
    this.documentSubject.next(normalized);

    const expanded = new Set<string>();
    this.initializedExpandableClauseKeys.clear();
    normalized.chapters.forEach((chapter, chapterIndex) =>
      expanded.add(this.chapterKey(chapterIndex, chapter.id))
    );
    this.expandedKeysSubject.next(expanded);

    this.rebuildFlatNodes();
  }

  // Clear all local state so re-entering the screen starts with a clean slate.
  resetState(): void {
    this.historyPast = [];
    this.historyFuture = [];
    this.documentSubject.next(null);
    this.flatNodesSubject.next([]);
    this.expandedKeysSubject.next(new Set());
    this.selectedArticleKeysSubject.next(new Set());
    this.initializedExpandableClauseKeys.clear();
    this.updateHistoryFlags();
  }

  // Undo về snapshot trước đó trong history.
  undo(): void {
    const current = this.documentSubject.value;
    if (!current) return;
    const previous = this.historyPast.pop();
    if (!previous) return;

    this.historyFuture.push(deepClone(current));
    this.documentSubject.next(this.autoNumberingService.renumberDocument(deepClone(previous)));
    this.updateHistoryFlags();
    this.rebuildFlatNodes();
  }

  // Redo snapshot đã undo.
  redo(): void {
    const current = this.documentSubject.value;
    if (!current) return;
    const next = this.historyFuture.pop();
    if (!next) return;

    this.historyPast.push(deepClone(current));
    this.documentSubject.next(this.autoNumberingService.renumberDocument(deepClone(next)));
    this.updateHistoryFlags();
    this.rebuildFlatNodes();
  }

  // Lấy snapshot hiện tại (clone sâu) để thao tác an toàn.
  getDocumentSnapshot(): DocumentInfo | null {
    return this.documentSubject.value ? deepClone(this.documentSubject.value) : null;
  }

  // Cập nhật metadata của văn bản, đi qua mutateDocument để có history + renumber.
  patchDocumentMetadata(
    patch: Partial<
      Pick<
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
      >
    >
  ): void {
    this.mutateDocument((doc) => ({ ...doc, ...patch }));
  }

  // Mở rộng toàn bộ node có khả năng expand.
  expandAll(): void {
    const next = new Set<string>();
    this.flatNodesSubject.value.forEach((node) => {
      if (node.isExpandable) next.add(node.key);
    });
    this.expandedKeysSubject.next(next);
    this.rebuildFlatNodes();
  }

  // Thu gọn toàn bộ cây.
  collapseAll(): void {
    this.expandedKeysSubject.next(new Set());
    this.rebuildFlatNodes();
  }

  // Toggle trạng thái expand/collapse của một node.
  toggleNode(nodeKey: string): void {
    const next = new Set(this.expandedKeysSubject.value);
    if (next.has(nodeKey)) {
      next.delete(nodeKey);
    } else {
      next.add(nodeKey);
    }
    this.expandedKeysSubject.next(next);
    this.rebuildFlatNodes();
  }

  // Cập nhật inline field theo nodeKey và fieldName.
  updateInlineField(nodeKey: string, fieldName: string, value: string): void {
    this.mutateDocument((doc) => {
      const node = this.findFlatNodeByKey(nodeKey);
      if (!node) return doc;

      // Nhánh chương.
      if (node.type === 'chapter') {
        const chapter = doc.chapters[node.sourcePath.chapterIndex];
        if (fieldName === 'title') chapter.title = this.stripDisplayPrefix(node.type, value);
        if (fieldName === 'summary') chapter.summary = value;
        if (fieldName === 'effectiveFrom') chapter.effectiveFrom = value;
        if (fieldName === 'effectiveTo') chapter.effectiveTo = value;
      // Nhánh mục.
      } else if (node.type === 'section') {
        const section = doc.chapters[node.sourcePath.chapterIndex].sections[node.sourcePath.sectionIndex!];
        if (fieldName === 'title') section.title = this.stripDisplayPrefix(node.type, value);
        if (fieldName === 'effectiveFrom') section.effectiveFrom = value;
        if (fieldName === 'effectiveTo') section.effectiveTo = value;
      // Nhánh điều.
      } else if (node.type === 'article') {
        const article =
          doc.chapters[node.sourcePath.chapterIndex].sections[node.sourcePath.sectionIndex!].articles[
            node.sourcePath.articleIndex!
          ];
        if (fieldName === 'title') article.title = this.stripDisplayPrefix(node.type, value);
        if (fieldName === 'content') article.content = value;
        if (fieldName === 'effectiveFrom') article.effectiveFrom = value;
        if (fieldName === 'effectiveTo') article.effectiveTo = value;
      // Nhánh khoản/điểm.
      } else {
        const clause =
          doc.chapters[node.sourcePath.chapterIndex].sections[node.sourcePath.sectionIndex!].articles[
            node.sourcePath.articleIndex!
          ].clauses[node.sourcePath.clauseIndex!];
        if (fieldName === 'clauseNumber') {
          // Chuẩn hóa số khoản/điểm đầu vào.
          const parse = this.parseClauseInput(value);
          clause.clauseNumber = parse.clauseNumber;
        } else {
          if (fieldName === 'content') clause.content = value;
          if (fieldName === 'effectiveFrom') clause.effectiveFrom = value;
          if (fieldName === 'effectiveTo') clause.effectiveTo = value;
        }
      }

      return doc;
    });
  }

  // Parse chuỗi nhập số khoản/điểm để xác định có phải điểm hay không.
  parseClauseInput(inputValue: string): ClauseInputParseResult {
    const normalized = inputValue.trim();
    const parts = normalized.split('.');

    if (parts.length === 2 && parts[0] && parts[1]) {
      return {
        isPoint: true,
        clauseNumber: normalized,
        parentClauseNumber: parts[0],
        pointLabel: parts[1],
      };
    }

    return {
      isPoint: false,
      clauseNumber: normalized,
      parentClauseNumber: null,
      pointLabel: null,
    };
  }

  // Thêm node tương đối theo before/after/inside.
  addNodeRelative(targetKey: string, direction: InsertDirection, newNodeType?: TreeNodeType): void {
    this.mutateDocument((doc) => {
      const target = this.findFlatNodeByKey(targetKey);
      if (!target) return doc;

      const desiredType = newNodeType ?? target.type;

      if (direction === 'inside') {
        this.insertInside(doc, target, desiredType);
      } else {
        this.insertSibling(doc, target, desiredType, direction);
      }

      return doc;
    });
  }

  // Xóa node theo kiểu cascade: xóa luôn toàn bộ con phía dưới.
  deleteNode(nodeKey: string): void {
    this.mutateDocument((doc) => {
      const node = this.findFlatNodeByKey(nodeKey);
      if (!node) return doc;

      // Xóa chương => xóa toàn bộ nhánh chương.
      if (node.type === 'chapter') {
        doc.chapters.splice(node.sourcePath.chapterIndex, 1);
      // Xóa mục => xóa toàn bộ điều/khoản/điểm trong mục.
      } else if (node.type === 'section') {
        doc.chapters[node.sourcePath.chapterIndex].sections.splice(node.sourcePath.sectionIndex!, 1);
      // Xóa điều => xóa toàn bộ khoản/điểm trong điều.
      } else if (node.type === 'article') {
        const articles = doc.chapters[node.sourcePath.chapterIndex].sections[node.sourcePath.sectionIndex!].articles;
        articles.splice(node.sourcePath.articleIndex!, 1);
      } else {
        // Xóa khoản/điểm trong legalClause list.
        const clauses =
          doc.chapters[node.sourcePath.chapterIndex].sections[node.sourcePath.sectionIndex!].articles[
            node.sourcePath.articleIndex!
          ].clauses;
        const clauseIndex = node.sourcePath.clauseIndex!;

        // Khi xóa khoản, cần xóa cả cụm điểm con ngay sau khoản đó.
        if (node.type === 'clause') {
          const endExclusive = this.getClauseGroupEndIndex(clauses, clauseIndex);
          clauses.splice(clauseIndex, endExclusive - clauseIndex);
        } else {
          clauses.splice(clauseIndex, 1);
        }
      }

      return doc;
    });
  }

  // Reorder trong cùng parent bằng index (API cũ, hiện vẫn giữ cho tương thích).
  reorderWithinParent(parentKey: string, nodeType: TreeNodeType, fromIndex: number, toIndex: number): void {
    this.mutateDocument((doc) => {
      if (nodeType === 'chapter') {
        moveItem(doc.chapters, fromIndex, toIndex);
        return doc;
      }

      const parent = this.findFlatNodeByKey(parentKey);
      if (!parent) return doc;

      if (nodeType === 'section' && parent.type === 'chapter') {
        moveItem(doc.chapters[parent.sourcePath.chapterIndex].sections, fromIndex, toIndex);
      }

      if (nodeType === 'article' && (parent.type === 'section' || parent.type === 'chapter')) {
        const section = this.resolveArticleContainerByParent(doc, parent);
        if (section) moveItem(section.articles, fromIndex, toIndex);
      }

      if ((nodeType === 'clause' || nodeType === 'point') && parent.type === 'article') {
        const clauses =
          doc.chapters[parent.sourcePath.chapterIndex].sections[parent.sourcePath.sectionIndex!].articles[
            parent.sourcePath.articleIndex!
          ].clauses;
        moveItem(clauses, fromIndex, toIndex);
      }

      return doc;
    });
  }

  // Reorder bằng source/target key (được dùng chính trong drag/drop hiện tại).
  reorderByNodeKeys(sourceKey: string, targetKey: string): MoveGuardResult {
    const sourceNode = this.findFlatNodeByKey(sourceKey);
    const targetNode = this.findFlatNodeByKey(targetKey);

    if (!sourceNode || !targetNode) {
      return { success: false, reason: 'Không tìm thấy node nguồn hoặc đích để sắp xếp.' };
    }

    const sameParent = sourceNode.parentKey === targetNode.parentKey;
    const sameType = sourceNode.type === targetNode.type;
    const clauseFamily =
      (sourceNode.type === 'clause' || sourceNode.type === 'point') &&
      (targetNode.type === 'clause' || targetNode.type === 'point');

    if (!sameParent || (!sameType && !clauseFamily)) {
      return { success: false, reason: 'Chỉ sắp xếp được node cùng cấp hợp lệ.' };
    }

    // Mutate theo từng loại node.
    this.mutateDocument((doc) => {
      if (sourceNode.type === 'chapter' && targetNode.type === 'chapter') {
        const fromIndex = sourceNode.sourcePath.chapterIndex;
        const toIndex = targetNode.sourcePath.chapterIndex;
        moveItem(doc.chapters, fromIndex, toIndex);
        return doc;
      }

      if (sourceNode.type === 'section' && targetNode.type === 'section') {
        const chapter = doc.chapters[sourceNode.sourcePath.chapterIndex];
        if (!chapter) return doc;
        const fromIndex = sourceNode.sourcePath.sectionIndex ?? -1;
        const toIndex = targetNode.sourcePath.sectionIndex ?? -1;
        moveItem(chapter.sections, fromIndex, toIndex);
        return doc;
      }

      if (sourceNode.type === 'article' && targetNode.type === 'article') {
        const section =
          doc.chapters[sourceNode.sourcePath.chapterIndex].sections[sourceNode.sourcePath.sectionIndex!];
        if (!section) return doc;
        const fromIndex = sourceNode.sourcePath.articleIndex ?? -1;
        const toIndex = targetNode.sourcePath.articleIndex ?? -1;
        moveItem(section.articles, fromIndex, toIndex);
        return doc;
      }

      if (clauseFamily) {
        const article =
          doc.chapters[sourceNode.sourcePath.chapterIndex].sections[sourceNode.sourcePath.sectionIndex!].articles[
            sourceNode.sourcePath.articleIndex!
          ];
        if (!article) return doc;

        const clauses = article.clauses;
        const fromIndex = sourceNode.sourcePath.clauseIndex ?? -1;
        const rawTargetIndex = targetNode.sourcePath.clauseIndex ?? -1;
        if (fromIndex < 0 || fromIndex >= clauses.length || rawTargetIndex < 0 || rawTargetIndex >= clauses.length) {
          return doc;
        }

        if (sourceNode.type === 'clause') {
          const endExclusive = this.getClauseGroupEndIndex(clauses, fromIndex);
          const moving = clauses.splice(fromIndex, endExclusive - fromIndex);
          if (moving.length === 0) return doc;

          const adjustedTarget = fromIndex < rawTargetIndex ? rawTargetIndex - moving.length : rawTargetIndex;
          const insertAt = Math.max(0, Math.min(adjustedTarget, clauses.length));
          clauses.splice(insertAt, 0, ...moving);
          return doc;
        }

        moveItem(clauses, fromIndex, rawTargetIndex);
        return doc;
      }

      return doc;
    });

    return { success: true };
  }

  // Move article sang section đích theo index.
  moveArticleToSection(articleKey: string, targetSectionKey: string, targetIndex: number): void {
    this.mutateDocument((doc) => {
      const articleNode = this.findFlatNodeByKey(articleKey);
      const sectionNode = this.findFlatNodeByKey(targetSectionKey);
      if (!articleNode || !sectionNode) return doc;
      if (articleNode.type !== 'article' || sectionNode.type !== 'section') return doc;

      const sourceArticles =
        doc.chapters[articleNode.sourcePath.chapterIndex].sections[articleNode.sourcePath.sectionIndex!].articles;
      const [article] = sourceArticles.splice(articleNode.sourcePath.articleIndex!, 1);
      if (!article) return doc;

      const targetArticles =
        doc.chapters[sectionNode.sourcePath.chapterIndex].sections[sectionNode.sourcePath.sectionIndex!].articles;

      const safeTargetIndex = Math.max(0, Math.min(targetIndex, targetArticles.length));
      targetArticles.splice(safeTargetIndex, 0, article);

      return doc;
    });
  }

  // Move node khác parent với guard nghiệp vụ.
  moveNodeCrossParent(sourceKey: string, targetKey: string): MoveGuardResult {
    const sourceNode = this.findFlatNodeByKey(sourceKey);
    const targetNode = this.findFlatNodeByKey(targetKey);
    if (!sourceNode || !targetNode) {
      return { success: false, reason: 'Không xác định được node nguồn hoặc đích.' };
    }

    if (sourceNode.key === targetNode.key) {
      return { success: false, reason: 'Không thể kéo node vào chính nó.' };
    }

    if (sourceNode.type === 'chapter') {
      return { success: false, reason: 'Không hỗ trợ kéo thả cross-parent cho Chương.' };
    }

    // Move mục trong phạm vi chương.
    if (sourceNode.type === 'section') {
      if (targetNode.type !== 'chapter' && targetNode.type !== 'section') {
        return { success: false, reason: 'Mục chỉ có thể chuyển trong phạm vi Chương.' };
      }

      const section =
        this.documentSubject.value?.chapters[sourceNode.sourcePath.chapterIndex]?.sections[
          sourceNode.sourcePath.sectionIndex!
        ];
      const targetChapter =
        this.documentSubject.value?.chapters[
          targetNode.type === 'chapter' ? targetNode.sourcePath.chapterIndex : targetNode.sourcePath.chapterIndex
        ];

      if (section && targetChapter && !isDateRangeWithin(section.effectiveFrom, section.effectiveTo, targetChapter.effectiveFrom, targetChapter.effectiveTo)) {
        return {
          success: false,
          reason: 'Khoảng hiệu lực của Mục nằm ngoài khoảng hiệu lực của Chương đích.',
        };
      }

      this.mutateDocument((doc) => {
        const sourceChapter = doc.chapters[sourceNode.sourcePath.chapterIndex];
        const [section] = sourceChapter.sections.splice(sourceNode.sourcePath.sectionIndex!, 1);
        if (!section) return doc;

        if (targetNode.type === 'chapter') {
          const targetChapter = doc.chapters[targetNode.sourcePath.chapterIndex];
          targetChapter.sections.push(section);
          return doc;
        }

        const targetChapter = doc.chapters[targetNode.sourcePath.chapterIndex];
        const insertAt = targetNode.sourcePath.sectionIndex ?? targetChapter.sections.length;
        targetChapter.sections.splice(insertAt, 0, section);
        return doc;
      });

      return { success: true };
    }

    // Move điều vào chương/mục/hoặc cạnh điều.
    if (sourceNode.type === 'article') {
      if (!['chapter', 'section', 'article'].includes(targetNode.type)) {
        return { success: false, reason: 'Điều chỉ có thể kéo vào Chương/Mục hoặc cạnh Điều khác.' };
      }

      const sourceArticle =
        this.documentSubject.value?.chapters[sourceNode.sourcePath.chapterIndex]?.sections[
          sourceNode.sourcePath.sectionIndex!
        ]?.articles[sourceNode.sourcePath.articleIndex!];

      const targetSection = this.resolveTargetSectionForMove(targetNode);
      if (sourceArticle && targetSection && !isDateRangeWithin(sourceArticle.effectiveFrom, sourceArticle.effectiveTo, targetSection.effectiveFrom, targetSection.effectiveTo)) {
        return {
          success: false,
          reason: 'Khoảng hiệu lực của Điều nằm ngoài khoảng hiệu lực của Mục đích.',
        };
      }

      this.mutateDocument((doc) => {
        const sourceArticles =
          doc.chapters[sourceNode.sourcePath.chapterIndex].sections[sourceNode.sourcePath.sectionIndex!].articles;
        const [article] = sourceArticles.splice(sourceNode.sourcePath.articleIndex!, 1);
        if (!article) return doc;

        if (targetNode.type === 'chapter') {
          const targetDummy = this.ensureDummySection(doc.chapters[targetNode.sourcePath.chapterIndex]);
          targetDummy.articles.push(article);
          return doc;
        }

        if (targetNode.type === 'section') {
          const targetSection = doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!];
          targetSection.articles.push(article);
          return doc;
        }

        const targetArticles =
          doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!].articles;
        const insertAt = targetNode.sourcePath.articleIndex ?? targetArticles.length;
        targetArticles.splice(insertAt, 0, article);
        return doc;
      });

      return { success: true };
    }

    // Move khoản/điểm trong phạm vi điều.
    if (sourceNode.type === 'clause' || sourceNode.type === 'point') {
      if (!['article', 'clause', 'point'].includes(targetNode.type)) {
        return { success: false, reason: 'Khoản/điểm chỉ có thể chuyển trong phạm vi Điều.' };
      }

      const sourceClause =
        this.documentSubject.value?.chapters[sourceNode.sourcePath.chapterIndex]?.sections[
          sourceNode.sourcePath.sectionIndex!
        ]?.articles[sourceNode.sourcePath.articleIndex!]?.clauses[sourceNode.sourcePath.clauseIndex!];

      const targetArticle = this.resolveTargetArticleForMove(targetNode);
      if (sourceClause && targetArticle && !isDateRangeWithin(sourceClause.effectiveFrom, sourceClause.effectiveTo, targetArticle.effectiveFrom, targetArticle.effectiveTo)) {
        return {
          success: false,
          reason: 'Khoảng hiệu lực của Khoản/Điểm nằm ngoài khoảng hiệu lực của Điều đích.',
        };
      }

      this.mutateDocument((doc) => {
        const sourceClauses =
          doc.chapters[sourceNode.sourcePath.chapterIndex].sections[sourceNode.sourcePath.sectionIndex!].articles[
            sourceNode.sourcePath.articleIndex!
          ].clauses;
        const sourceStart = sourceNode.sourcePath.clauseIndex!;
        let moving: ClauseInfo[] = [];

        if (sourceNode.type === 'clause') {
          const endExclusive = this.getClauseGroupEndIndex(sourceClauses, sourceStart);
          moving = sourceClauses.splice(sourceStart, endExclusive - sourceStart);
        } else {
          const [single] = sourceClauses.splice(sourceStart, 1);
          moving = single ? [single] : [];
        }
        if (moving.length === 0) return doc;

        if (targetNode.type === 'article') {
          const targetArticle =
            doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!].articles[
              targetNode.sourcePath.articleIndex!
            ];
          targetArticle.clauses.push(...moving);
          return doc;
        }

        const targetClauses =
          doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!].articles[
            targetNode.sourcePath.articleIndex!
          ].clauses;
        const rawInsertAt = targetNode.sourcePath.clauseIndex ?? targetClauses.length;
        const adjustedInsertAt =
          sourceClauses === targetClauses && sourceStart < rawInsertAt
            ? rawInsertAt - moving.length
            : rawInsertAt;
        const insertAt = Math.max(0, Math.min(adjustedInsertAt, targetClauses.length));
        targetClauses.splice(insertAt, 0, ...moving);
        return doc;
      });

      return { success: true };
    }

    return { success: false, reason: 'Kiểu node không được hỗ trợ kéo thả cross-parent.' };
  }

  // Gán tập article đang selected cho thao tác group.
  setSelectedArticles(articleKeys: string[]): void {
    this.selectedArticleKeysSubject.next(new Set(articleKeys));
  }

  // Gom nhiều điều thành một mục mới trong chương.
  groupSelectedArticlesIntoNewSection(chapterKey: string, sectionTitle: string): void {
    this.mutateDocument((doc) => {
      const chapterNode = this.findFlatNodeByKey(chapterKey);
      if (!chapterNode || chapterNode.type !== 'chapter') return doc;

      const selected = this.selectedArticleKeysSubject.value;
      if (selected.size === 0) return doc;

      const chapter = doc.chapters[chapterNode.sourcePath.chapterIndex];
      const groupedArticles: ArticleInfo[] = [];

      chapter.sections.forEach((section) => {
        const remaining: ArticleInfo[] = [];
        section.articles.forEach((article, articleIndex) => {
          const chapterKey = this.chapterKey(chapterNode.sourcePath.chapterIndex, chapter.id);
          const sectionKey = this.sectionKey(chapterKey, section.id);
          const key = this.articleKey(
            sectionKey,
            article.id
          );
          if (selected.has(key)) groupedArticles.push(article);
          else remaining.push(article);
        });
        section.articles = remaining;
      });

      if (groupedArticles.length === 0) return doc;

      const newSection: SectionInfo = {
        id: this.nextTempId(),
        sectionNumber: 0,
        title: sectionTitle || 'Mục mới',
        effectiveFrom: chapter.effectiveFrom,
        effectiveTo: chapter.effectiveTo,
        orderIndex: 0,
        articles: groupedArticles,
      };

      chapter.sections.push(newSection);
      this.selectedArticleKeysSubject.next(new Set());
      return doc;
    });
  }

  // Tách mục thành mục ảo để giữ article trực tiếp dưới chương.
  ungroupSection(sectionKey: string): void {
    this.mutateDocument((doc) => {
      const sectionNode = this.findFlatNodeByKey(sectionKey);
      if (!sectionNode || sectionNode.type !== 'section') return doc;

      const chapter = doc.chapters[sectionNode.sourcePath.chapterIndex];
      const section = chapter.sections[sectionNode.sourcePath.sectionIndex!];
      if (!section) return doc;

      const dummySection: SectionInfo = {
        id: this.nextTempId(),
        sectionNumber: null as unknown as number,
        title: '',
        effectiveFrom: section.effectiveFrom,
        effectiveTo: section.effectiveTo,
        orderIndex: section.orderIndex,
        articles: section.articles,
      };

      chapter.sections.splice(sectionNode.sourcePath.sectionIndex!, 1, dummySection);
      return doc;
    });
  }

  // Tách điều theo khoảng text đã chọn.
  splitArticleByRange(articleKey: string, startIndex: number, endIndex: number): void {
    this.mutateDocument((doc) => {
      const articleNode = this.findFlatNodeByKey(articleKey);
      if (!articleNode || articleNode.type !== 'article') return doc;

      const article =
        doc.chapters[articleNode.sourcePath.chapterIndex].sections[articleNode.sourcePath.sectionIndex!].articles[
          articleNode.sourcePath.articleIndex!
        ];

      const text = article.content || '';
      if (startIndex < 0 || endIndex <= startIndex || endIndex > text.length) return doc;

      const firstContent = text.slice(0, startIndex).trim();
      const secondContent = text.slice(endIndex).trim();
      const extracted = text.slice(startIndex, endIndex).trim();

      article.content = firstContent;
      const newArticle: ArticleInfo = {
        ...article,
        id: this.nextTempId(),
        articleNumber: 0,
        title: `${article.title} (tách)`,
        content: `${extracted} ${secondContent}`.trim(),
        clauses: deepClone(article.clauses),
      };

      const list =
        doc.chapters[articleNode.sourcePath.chapterIndex].sections[articleNode.sourcePath.sectionIndex!].articles;
      list.splice(articleNode.sourcePath.articleIndex! + 1, 0, newArticle);

      return doc;
    });
  }

  // Gộp 2 điều liền cấp thành 1 điều.
  mergeArticles(firstArticleKey: string, secondArticleKey: string): void {
    this.mutateDocument((doc) => {
      const firstNode = this.findFlatNodeByKey(firstArticleKey);
      const secondNode = this.findFlatNodeByKey(secondArticleKey);
      if (!firstNode || !secondNode) return doc;
      if (firstNode.type !== 'article' || secondNode.type !== 'article') return doc;

      if (
        firstNode.sourcePath.chapterIndex !== secondNode.sourcePath.chapterIndex ||
        firstNode.sourcePath.sectionIndex !== secondNode.sourcePath.sectionIndex
      ) {
        return doc;
      }

      const articles =
        doc.chapters[firstNode.sourcePath.chapterIndex].sections[firstNode.sourcePath.sectionIndex!].articles;
      const aIndex = Math.min(firstNode.sourcePath.articleIndex!, secondNode.sourcePath.articleIndex!);
      const bIndex = Math.max(firstNode.sourcePath.articleIndex!, secondNode.sourcePath.articleIndex!);
      const first = articles[aIndex];
      const second = articles[bIndex];

      first.content = `${first.content}\n\n${second.content}`.trim();
      first.clauses = [...first.clauses, ...second.clauses];
      articles.splice(bIndex, 1);

      return doc;
    });
  }

  // Tạo payload nháp bằng cách set documentStatus = DRAFT.
  saveDraftPayload(): DocumentInfo | null {
    const snapshot = this.getDocumentSnapshot();
    if (!snapshot) return null;

    (snapshot as unknown as { documentStatus: DocumentStatus }).documentStatus =
      'DRAFT' as unknown as DocumentStatus;
    return snapshot;
  }

  // Validate cho submit. strict=true kiểm tra đầy đủ, strict=false kiểm tra nhẹ.
  validateForSubmit(strict: boolean): ValidationIssue[] {
    const doc = this.documentSubject.value;
    if (!doc) return [];

    const metadataIssues = this.validateDocumentMetadata(doc);

    if (!strict) return [...metadataIssues, ...this.validateDateAndDuplicateIssues(doc)];

    const issues: ValidationIssue[] = [];
    doc.chapters.forEach((chapter, chapterIndex) => {
      const chapterKey = this.chapterKey(chapterIndex, chapter.id);
      const chapterArticles = chapter.sections.flatMap((s) => s.articles);
      if (chapterArticles.length === 0) {
        issues.push({
          code: 'CHAPTER_HAS_NO_ARTICLE',
          nodeKey: chapterKey,
          message: 'Chương phải có ít nhất 1 điều.',
        });
      }

      chapter.sections.forEach((section) => {
        const sectionKey = this.sectionKey(chapterKey, section.id);
        section.articles.forEach((article) => {
          const articleKey = this.articleKey(sectionKey, article.id);
          if (!article.content || !article.content.trim()) {
            issues.push({
              code: 'ARTICLE_EMPTY_CONTENT',
              nodeKey: articleKey,
              message: 'Điều không được để trống nội dung.',
            });
          }
          if (!article.clauses || article.clauses.length === 0) {
            issues.push({
              code: 'ARTICLE_HAS_NO_CLAUSE',
              nodeKey: articleKey,
              message: 'Điều phải có ít nhất 1 khoản.',
            });
          }
        });
      });
    });

    return [...metadataIssues, ...issues, ...this.validateDateAndDuplicateIssues(doc)];
  }

  // Only validate top-level metadata fields (no chapter/section/article/clause checks).
  validateMetadataOnly(): ValidationIssue[] {
    const doc = this.documentSubject.value;
    if (!doc) return [];
    return this.validateDocumentMetadata(doc);
  }

  private validateDocumentMetadata(doc: DocumentInfo): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const rootNodeKey = 'document:root';

    if (!safeString(doc.documentCode).trim()) {
      issues.push({
        code: 'REQUIRED_FIELD',
        nodeKey: rootNodeKey,
        message: 'Mã văn bản là bắt buộc.',
      });
    }

    if (!doc.documentType) {
      issues.push({
        code: 'REQUIRED_FIELD',
        nodeKey: rootNodeKey,
        message: 'Loại văn bản là bắt buộc.',
      });
    }

    if (!safeString(doc.title).trim()) {
      issues.push({
        code: 'REQUIRED_FIELD',
        nodeKey: rootNodeKey,
        message: 'Tiêu đề văn bản là bắt buộc.',
      });
    }

    if (!safeString(doc.issuingBody).trim()) {
      issues.push({
        code: 'REQUIRED_FIELD',
        nodeKey: rootNodeKey,
        message: 'Cơ quan ban hành là bắt buộc.',
      });
    }

    if (!safeString(doc.issueDate).trim()) {
      issues.push({
        code: 'REQUIRED_FIELD',
        nodeKey: rootNodeKey,
        message: 'Ngày ban hành là bắt buộc.',
      });
    }

    if (!safeString(doc.effectiveDate).trim()) {
      issues.push({
        code: 'REQUIRED_FIELD',
        nodeKey: rootNodeKey,
        message: 'Ngày hiệu lực là bắt buộc.',
      });
    }

    const issueTime = new Date(doc.issueDate).getTime();
    const effectiveTime = new Date(doc.effectiveDate).getTime();
    const expireText = safeString(doc.expireDate).trim();
    const expireTime = expireText ? new Date(expireText).getTime() : NaN;

    if (safeString(doc.issueDate).trim() && !isFinite(issueTime)) {
      issues.push({
        code: 'INVALID_DATE',
        nodeKey: rootNodeKey,
        message: 'Ngày ban hành không hợp lệ.',
      });
    }

    if (safeString(doc.effectiveDate).trim() && !isFinite(effectiveTime)) {
      issues.push({
        code: 'INVALID_DATE',
        nodeKey: rootNodeKey,
        message: 'Ngày hiệu lực không hợp lệ.',
      });
    }

    if (expireText && !isFinite(expireTime)) {
      issues.push({
        code: 'INVALID_DATE',
        nodeKey: rootNodeKey,
        message: 'Ngày hết hiệu lực không hợp lệ.',
      });
    }

    // if (isFinite(effectiveTime)) {
    //   const today = new Date();
    //   today.setHours(0, 0, 0, 0);
    //   if (effectiveTime > today.getTime()) {
    //     issues.push({
    //       code: 'INVALID_DATE',
    //       nodeKey: rootNodeKey,
    //       message: 'Ngày hiệu lực không được ở tương lai.',
    //     });
    //   }
    // }

    if (isFinite(issueTime) && isFinite(effectiveTime) && effectiveTime < issueTime) {
      issues.push({
        code: 'INVALID_DATE',
        nodeKey: rootNodeKey,
        message: 'Ngày hiệu lực không được sớm hơn ngày ban hành.',
      });
    }

    if (expireText && isFinite(expireTime) && isFinite(effectiveTime) && expireTime < effectiveTime) {
      issues.push({
        code: 'INVALID_DATE',
        nodeKey: rootNodeKey,
        message: 'Ngày hết hiệu lực phải lớn hơn hoặc bằng ngày hiệu lực.',
      });
    }

    return issues;
  }

  // Validate về ngày hiệu lực và trùng số khoản.
  private validateDateAndDuplicateIssues(doc: DocumentInfo): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const docFrom = new Date(doc.effectiveDate).getTime();
    const docTo = new Date(doc.expireDate).getTime();
    const hasDocFrom = isFinite(docFrom);
    const hasDocTo = isFinite(docTo);

    doc.chapters.forEach((chapter, chapterIndex) => {
      const chapterKey = this.chapterKey(chapterIndex, chapter.id);
      chapter.sections.forEach((section) => {
        const sectionKey = this.sectionKey(chapterKey, section.id);
        section.articles.forEach((article) => {
          const articleKey = this.articleKey(sectionKey, article.id);
          const articleFrom = new Date(article.effectiveFrom).getTime();
          const articleTo = new Date(article.effectiveTo).getTime();

          const articleOutOfRange =
            (hasDocFrom && isFinite(articleFrom) && articleFrom < docFrom) ||
            (hasDocTo && isFinite(articleTo) && articleTo > docTo);

          if (articleOutOfRange) {
            issues.push({
              code: 'DATE_OUT_OF_RANGE',
              nodeKey: articleKey,
              message: 'Ngày hiệu lực của điều nằm ngoài phạm vi ngày của văn bản gốc.',
            });
          }

          const duplicates = findDuplicates(article.clauses.map((c) => c.clauseNumber?.trim() || ''));
          if (duplicates.length > 0) {
            issues.push({
              code: 'DUPLICATE_CLAUSE_NUMBER',
              nodeKey: articleKey,
              message: `Trùng số khoản trong cùng một điều: ${duplicates.join(', ')}`,
            });
          }

          article.clauses.forEach((clause) => {
            const clauseKey = this.clauseKey(articleKey, clause.id);
            const clauseFrom = new Date(clause.effectiveFrom).getTime();
            const clauseTo = new Date(clause.effectiveTo).getTime();
            const clauseOutOfRange =
              (hasDocFrom && isFinite(clauseFrom) && clauseFrom < docFrom) ||
              (hasDocTo && isFinite(clauseTo) && clauseTo > docTo);

            if (clauseOutOfRange) {
              issues.push({
                code: 'DATE_OUT_OF_RANGE',
                nodeKey: clauseKey,
                message: 'Ngày hiệu lực của khoản nằm ngoài phạm vi ngày của văn bản gốc.',
              });
            }
          });
        });
      });
    });

    return issues;
  }

  // Chèn node con bên trong node hiện tại.
  private insertInside(doc: DocumentInfo, target: FlatTreeNode, desiredType: TreeNodeType): void {
    if (target.type === 'chapter' && desiredType === 'section') {
      doc.chapters[target.sourcePath.chapterIndex].sections.push(this.createEmptySection(doc.chapters[target.sourcePath.chapterIndex]));
      return;
    }

    if (target.type === 'section' && desiredType === 'article') {
      doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!].articles.push(
        this.createEmptyArticle(doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!])
      );
      return;
    }

    if (target.type === 'article' && (desiredType === 'clause' || desiredType === 'point')) {
      doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!].articles[
        target.sourcePath.articleIndex!
      ].clauses.push(this.createEmptyClause());
      return;
    }

    // Thêm điểm dưới khoản: chèn ngay sau cụm điểm cùng parent khoản.
    if (target.type === 'clause' && desiredType === 'point') {
      const article =
        doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!].articles[
          target.sourcePath.articleIndex!
        ];
      const clauses = article.clauses;
      const parentClause = clauses[target.sourcePath.clauseIndex!];
      if (!parentClause) return;

      const parentParse = this.parseClauseInput(parentClause.clauseNumber || '');
      const parentBase = parentParse.isPoint ? parentParse.parentClauseNumber : parentParse.clauseNumber;
      if (!parentBase) return;

      let insertAt = target.sourcePath.clauseIndex! + 1;
      while (insertAt < clauses.length) {
        const currentParse = this.parseClauseInput(clauses[insertAt].clauseNumber || '');
        if (!(currentParse.isPoint && currentParse.parentClauseNumber === parentBase)) break;
        insertAt += 1;
      }

      clauses.splice(insertAt, 0, this.createEmptyPoint(parentBase));
      return;
    }

    if (target.type === 'chapter' && desiredType === 'article') {
      const chapter = doc.chapters[target.sourcePath.chapterIndex];
      const dummy = this.ensureDummySection(chapter);
      const dummyIndex = chapter.sections.findIndex((section) => section.id === dummy.id);

      // Business rule: article trực tiếp trong chương luôn đi qua mục ảo ở cuối danh sách mục.
      if (dummyIndex >= 0 && dummyIndex !== chapter.sections.length - 1) {
        const [movedDummy] = chapter.sections.splice(dummyIndex, 1);
        if (movedDummy) {
          chapter.sections.push(movedDummy);
        }
      }

      const targetDummy = chapter.sections[chapter.sections.length - 1] || dummy;
      targetDummy.articles.push(this.createEmptyArticle(targetDummy));
    }
  }

  // Chèn node cùng cấp trước/sau target.
  private insertSibling(
    doc: DocumentInfo,
    target: FlatTreeNode,
    desiredType: TreeNodeType,
    direction: Exclude<InsertDirection, 'inside'>
  ): void {
    const shift = direction === 'before' ? 0 : 1;

    if (target.type === 'chapter' && desiredType === 'chapter') {
      doc.chapters.splice(target.sourcePath.chapterIndex + shift, 0, this.createEmptyChapter());
      return;
    }

    if (target.type === 'section' && desiredType === 'section') {
      const sections = doc.chapters[target.sourcePath.chapterIndex].sections;
      sections.splice(target.sourcePath.sectionIndex! + shift, 0, this.createEmptySection(doc.chapters[target.sourcePath.chapterIndex]));
      return;
    }

    if (target.type === 'article' && desiredType === 'article') {
      const articles =
        doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!].articles;
      articles.splice(target.sourcePath.articleIndex! + shift, 0, this.createEmptyArticle(doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!]));
      return;
    }

    if ((target.type === 'clause' || target.type === 'point') && (desiredType === 'clause' || desiredType === 'point')) {
      const clauses =
        doc.chapters[target.sourcePath.chapterIndex].sections[target.sourcePath.sectionIndex!].articles[
          target.sourcePath.articleIndex!
        ].clauses;

      if (target.type === 'clause' && desiredType === 'clause') {
        let insertAt = target.sourcePath.clauseIndex! + shift;

        // Add-after on a clause that has points must insert after the whole point group,
        // otherwise existing points are reassigned to the newly inserted clause.
        if (direction === 'after') {
          const targetClause = clauses[target.sourcePath.clauseIndex!];
          const base = this.parseClauseInput(targetClause?.clauseNumber || '').clauseNumber;
          while (insertAt < clauses.length) {
            const parse = this.parseClauseInput(clauses[insertAt]?.clauseNumber || '');
            if (!(parse.isPoint && parse.parentClauseNumber === base)) {
              break;
            }
            insertAt += 1;
          }
        }

        clauses.splice(insertAt, 0, this.createEmptyClause());
        return;
      }

      // Khi đang ở điểm và thêm trước/sau, phải tạo thêm điểm cùng nhóm khoản cha.
      if (target.type === 'point' && desiredType === 'point') {
        const targetClause = clauses[target.sourcePath.clauseIndex!];
        const parse = this.parseClauseInput(targetClause?.clauseNumber || '');
        const parentClauseNumber = parse.parentClauseNumber || '1';
        clauses.splice(target.sourcePath.clauseIndex! + shift, 0, this.createEmptyPoint(parentClauseNumber));
        return;
      }

      clauses.splice(target.sourcePath.clauseIndex! + shift, 0, this.createEmptyClause());
    }
  }

  // Resolve container article khi parent là section/chapter.
  private resolveArticleContainerByParent(doc: DocumentInfo, parent: FlatTreeNode): SectionInfo | null {
    if (parent.type === 'section') {
      return doc.chapters[parent.sourcePath.chapterIndex].sections[parent.sourcePath.sectionIndex!];
    }

    if (parent.type === 'chapter') {
      return this.ensureDummySection(doc.chapters[parent.sourcePath.chapterIndex]);
    }

    return null;
  }

  // Resolve section đích cho move article.
  private resolveTargetSectionForMove(targetNode: FlatTreeNode): SectionInfo | null {
    const doc = this.documentSubject.value;
    if (!doc) return null;

    if (targetNode.type === 'section') {
      return doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!];
    }

    if (targetNode.type === 'article') {
      return doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!];
    }

    if (targetNode.type === 'chapter') {
      const chapter = doc.chapters[targetNode.sourcePath.chapterIndex];
      return {
        id: 0,
        sectionNumber: 0,
        title: '',
        effectiveFrom: chapter.effectiveFrom,
        effectiveTo: chapter.effectiveTo,
        orderIndex: 0,
        articles: [],
      };
    }

    return null;
  }

  // Resolve article đích cho move clause/point.
  private resolveTargetArticleForMove(targetNode: FlatTreeNode): ArticleInfo | null {
    const doc = this.documentSubject.value;
    if (!doc) return null;

    if (targetNode.type === 'article') {
      return doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!].articles[
        targetNode.sourcePath.articleIndex!
      ];
    }

    if (targetNode.type === 'clause' || targetNode.type === 'point') {
      return doc.chapters[targetNode.sourcePath.chapterIndex].sections[targetNode.sourcePath.sectionIndex!].articles[
        targetNode.sourcePath.articleIndex!
      ];
    }

    return null;
  }

  // Đảm bảo chương luôn có dummy section khi cần chứa article trực tiếp.
  private ensureDummySection(chapter: ChapterInfo): SectionInfo {
    const existing = chapter.sections.find((section) => this.isDummySection(section));
    if (existing) return existing;

    const dummy: SectionInfo = {
      id: this.nextTempId(),
      sectionNumber: null as unknown as number,
      title: '',
      effectiveFrom: chapter.effectiveFrom,
      effectiveTo: chapter.effectiveTo,
      orderIndex: chapter.sections.length,
      articles: [],
    };

    chapter.sections.push(dummy);
    return dummy;
  }

  // Factory tạo chương rỗng.
  private createEmptyChapter(): ChapterInfo {
    return {
      id: this.nextTempId(),
      chapterNumber: 0,
      title: 'Chương mới',
      summary: '',
      effectiveFrom: '',
      effectiveTo: '',
      orderIndex: 0,
      sections: [],
    };
  }

  // Factory tạo mục rỗng (kế thừa hiệu lực từ chương).
  private createEmptySection(chapter: ChapterInfo): SectionInfo {
    return {
      id: this.nextTempId(),
      sectionNumber: 0,
      title: 'Mục mới',
      effectiveFrom: chapter.effectiveFrom,
      effectiveTo: chapter.effectiveTo,
      orderIndex: 0,
      articles: [],
    };
  }

  // Factory tạo điều rỗng (kế thừa hiệu lực từ mục).
  private createEmptyArticle(section: SectionInfo): ArticleInfo {
    return {
      id: this.nextTempId(),
      articleNumber: 0,
      title: 'Điều mới',
      content: '',
      effectiveFrom: section.effectiveFrom,
      effectiveTo: section.effectiveTo,
      orderIndex: 0,
      clauses: [],
    };
  }

  // Factory tạo khoản rỗng.
  private createEmptyClause(): ClauseInfo {
    return {
      id: this.nextTempId(),
      clauseNumber: '1',
      content: '',
      effectiveFrom: '',
      effectiveTo: '',
      orderIndex: 0,
    };
  }

  // Factory tạo điểm rỗng với parent khoản đầu vào.
  private createEmptyPoint(parentClauseNumber: string): ClauseInfo {
    return {
      id: this.nextTempId(),
      clauseNumber: `${parentClauseNumber}.a`,
      content: '',
      effectiveFrom: '',
      effectiveTo: '',
      orderIndex: 0,
    };
  }

  // Rebuild danh sách phẳng từ tree gốc để render.
  private rebuildFlatNodes(): void {
    const document = this.documentSubject.value;
    if (!document) {
      this.flatNodesSubject.next([]);
      return;
    }

    const expanded = new Set(this.expandedKeysSubject.value);
    let expandedChanged = false;
    const nodes: FlatTreeNode[] = [];

    document.chapters.forEach((chapter, chapterIndex) => {
      const dummyChapter = this.isDummyChapter(chapter);
      const chapterKey = this.chapterKey(chapterIndex, chapter.id);
      // Chương ảo không render ra UI, nhưng luôn được xem như expanded
      // để article/section bên trong không bị ẩn theo cơ chế collapse.
      const chapterExpanded = dummyChapter ? true : expanded.has(chapterKey);

      if (!dummyChapter) {
        nodes.push({
          key: chapterKey,
          id: chapter.id,
          type: 'chapter',
          depth: 0,
          parentKey: null,
          title: `Chương ${chapter.chapterNumber}: ${chapter.title}`,
          subtitle: chapter.summary,
          isExpandable: true,
          isExpanded: chapterExpanded,
          hiddenByCollapse: false,
          sourcePath: { chapterIndex },
        });
      }

      if (!chapterExpanded) return;

      chapter.sections.forEach((section, sectionIndex) => {
        const dummy = this.isDummySection(section);
        const sectionKey = this.sectionKey(chapterKey, section.id);
        const sectionExpanded = expanded.has(sectionKey);

        if (!dummy) {
          nodes.push({
            key: sectionKey,
            id: section.id,
            type: 'section',
            depth: dummyChapter ? 0 : 1,
            parentKey: dummyChapter ? null : chapterKey,
            title: `Mục ${section.sectionNumber}: ${section.title}`,
            isExpandable: true,
            isExpanded: sectionExpanded,
            hiddenByCollapse: false,
            isDummySection: false,
            sourcePath: { chapterIndex, sectionIndex },
          });

          if (!sectionExpanded) return;
        }

        section.articles.forEach((article, articleIndex) => {
          const articleKey = this.articleKey(sectionKey, article.id);
          const articleExpanded = expanded.has(articleKey);

          nodes.push({
            key: articleKey,
            id: article.id,
            type: 'article',
            depth: dummyChapter ? (dummy ? 0 : 1) : (dummy ? 1 : 2),
            parentKey: dummy
              ? (dummyChapter ? null : chapterKey)
              : sectionKey,
            title: `Điều ${article.articleNumber}: ${article.title}`,
            subtitle: article.content,
            isExpandable: true,
            isExpanded: articleExpanded,
            hiddenByCollapse: false,
            sourcePath: { chapterIndex, sectionIndex, articleIndex },
          });

          if (!articleExpanded) return;

          const clauseDepth = dummyChapter ? (dummy ? 1 : 2) : (dummy ? 2 : 3);
          const pointDepth = clauseDepth + 1;
          const clauseStateByBase = new Map<string, { key: string; isExpanded: boolean }>();

          article.clauses.forEach((clause, clauseIndex) => {
            const clauseKey = this.clauseKey(articleKey, clause.id);
            const parse = this.parseClauseInput(clause.clauseNumber || '');
            const isPoint = parse.isPoint;

            if (!isPoint) {
              let hasPointChildren = false;
              for (let nextIndex = clauseIndex + 1; nextIndex < article.clauses.length; nextIndex += 1) {
                const nextParse = this.parseClauseInput(article.clauses[nextIndex].clauseNumber || '');
                if (!nextParse.isPoint) {
                  break;
                }
                if (nextParse.parentClauseNumber === parse.clauseNumber) {
                  hasPointChildren = true;
                }
              }

              if (hasPointChildren && !this.initializedExpandableClauseKeys.has(clauseKey)) {
                this.initializedExpandableClauseKeys.add(clauseKey);
                expanded.add(clauseKey);
                expandedChanged = true;
              }

              const clauseExpanded = hasPointChildren ? expanded.has(clauseKey) : false;
              clauseStateByBase.set(parse.clauseNumber, { key: clauseKey, isExpanded: clauseExpanded });

              nodes.push({
                key: clauseKey,
                id: clause.id,
                type: 'clause',
                depth: clauseDepth,
                parentKey: articleKey,
                title: `Khoản ${clause.clauseNumber}`,
                subtitle: clause.content,
                isExpandable: hasPointChildren,
                isExpanded: clauseExpanded,
                hiddenByCollapse: false,
                sourcePath: { chapterIndex, sectionIndex, articleIndex, clauseIndex },
              });
              return;
            }

            const parentState = parse.parentClauseNumber
              ? clauseStateByBase.get(parse.parentClauseNumber)
              : undefined;
            if (parentState && !parentState.isExpanded) {
              return;
            }

            nodes.push({
              key: clauseKey,
              id: clause.id,
              type: 'point',
              depth: pointDepth,
              parentKey: parentState?.key || articleKey,
              title: `Điểm ${parse.pointLabel || ''}`,
              subtitle: clause.content,
              isExpandable: false,
              isExpanded: false,
              hiddenByCollapse: false,
              sourcePath: { chapterIndex, sectionIndex, articleIndex, clauseIndex },
            });
          });
        });
      });
    });

    if (expandedChanged) {
      this.expandedKeysSubject.next(expanded);
    }

    this.flatNodesSubject.next(nodes);
  }

  // Hàm mutate trung tâm: push history, mutate, renumber, publish, rebuild.
  private mutateDocument(mutator: (draft: DocumentInfo) => DocumentInfo): void {
    const current = this.documentSubject.value;
    if (!current) return;

    this.historyPast.push(deepClone(current));
    this.historyFuture = [];

    const draft = deepClone(current);
    const mutated = mutator(draft);
    const renumbered = this.autoNumberingService.renumberDocument(mutated);
    this.documentSubject.next(renumbered);
    this.updateHistoryFlags();
    this.rebuildFlatNodes();
  }

  // Đồng bộ cờ undo/redo ra UI.
  private updateHistoryFlags(): void {
    this.canUndoSubject.next(this.historyPast.length > 0);
    this.canRedoSubject.next(this.historyFuture.length > 0);
  }

  // Tìm node phẳng theo key.
  private findFlatNodeByKey(key: string): FlatTreeNode | undefined {
    return this.flatNodesSubject.value.find((node) => node.key === key);
  }

  private getClauseGroupEndIndex(clauses: ClauseInfo[], clauseIndex: number): number {
    const baseParse = this.parseClauseInput(clauses[clauseIndex]?.clauseNumber || '');
    const baseClauseNumber = baseParse.clauseNumber;
    let endExclusive = clauseIndex + 1;

    while (endExclusive < clauses.length) {
      const nextParse = this.parseClauseInput(clauses[endExclusive]?.clauseNumber || '');
      if (!(nextParse.isPoint && nextParse.parentClauseNumber === baseClauseNumber)) {
        break;
      }
      endExclusive += 1;
    }

    return endExclusive;
  }

  // Tìm key theo id (ưu tiên type mong muốn nếu có).
  findNodeKeyByIdentity(id: number, preferredType?: TreeNodeType): string | null {
    if (preferredType) {
      const preferred = this.flatNodesSubject.value.find(
        (node) => node.id === id && node.type === preferredType
      );
      if (preferred) return preferred.key;
    }

    const fallback = this.flatNodesSubject.value.find((node) => node.id === id);
    return fallback?.key ?? null;
  }

  // Bỏ prefix hiển thị (Chương/Mục/Điều) trước khi lưu title thật.
  private stripDisplayPrefix(type: TreeNodeType, input: string): string {
    if (!input) return '';

    if (type === 'chapter') {
      return input.replace(/^\s*Chương\s+\d+\s*:\s*/iu, '');
    }

    if (type === 'section') {
      return input.replace(/^\s*Mục\s+\d+\s*:\s*/iu, '');
    }

    if (type === 'article') {
      return input.replace(/^\s*Điều\s+\d+\s*:\s*/iu, '');
    }

    return input;
  }

  // Normalize payload parse/backend về shape an toàn trước khi xử lý tiếp.
  private normalizeIncomingDocument(document: DocumentInfo): DocumentInfo {
    const doc = deepClone(document) as unknown as {
      id: number | null;
      documentCode: string | null;
      documentType: DocumentInfo['documentType'];
      title: string | null;
      issuingBody: string | null;
      issueDate: string | null;
      effectiveDate: string | null;
      expireDate: string | null;
      gazetteNumber: string | null;
      documentStatus: DocumentInfo['documentStatus'] | null;
      sourceUrl: string | null;
      chapters: Array<{
        id: number | null;
        chapterNumber: number | null;
        title: string | null;
        summary: string | null;
        effectiveFrom: string | null;
        effectiveTo: string | null;
        orderIndex: number;
        sections: Array<{
          id: number | null;
          sectionNumber: number | null;
          title: string | null;
          effectiveFrom: string | null;
          effectiveTo: string | null;
          orderIndex: number;
          articles: Array<{
            id: number | null;
            articleNumber: number;
            title: string | null;
            content: string | null;
            effectiveFrom: string | null;
            effectiveTo: string | null;
            orderIndex: number;
            clauses: Array<{
              id: number | null;
              clauseNumber: string | null;
              content: string | null;
              effectiveFrom: string | null;
              effectiveTo: string | null;
              orderIndex: number;
            }>;
          }>;
        }>;
      }>;
    };

    doc.id = this.ensureNodeId(doc.id);
    doc.documentCode = safeString(doc.documentCode);
    doc.title = safeString(doc.title);
    doc.issuingBody = safeString(doc.issuingBody);
    doc.issueDate = safeString(doc.issueDate);
    doc.effectiveDate = safeString(doc.effectiveDate);
    doc.expireDate = safeString(doc.expireDate);
    doc.gazetteNumber = safeString(doc.gazetteNumber);
    doc.sourceUrl = safeString(doc.sourceUrl);

    doc.chapters = (doc.chapters || []).map((chapter) => {
      chapter.id = this.ensureNodeId(chapter.id);
      const isDummyChapter = this.isRawDummyChapter(chapter.chapterNumber, chapter.title, chapter.summary);
      // Chương ảo phải giữ nguyên null để round-trip create payload đúng backend contract.
      chapter.chapterNumber = isDummyChapter ? null : (chapter.chapterNumber ?? 0);
      chapter.title = isDummyChapter ? null : safeString(chapter.title);
      chapter.summary = isDummyChapter ? null : safeString(chapter.summary);
      chapter.effectiveFrom = safeString(chapter.effectiveFrom);
      chapter.effectiveTo = safeString(chapter.effectiveTo);

      chapter.sections = (chapter.sections || []).map((section) => {
        section.id = this.ensureNodeId(section.id);
        const isDummySection = this.isRawDummySection(section.sectionNumber, section.title);
        // Mục ảo từ backend giữ nguyên null để round-trip payload đúng contract.
        section.title = isDummySection ? null : safeString(section.title);
        section.effectiveFrom = safeString(section.effectiveFrom || chapter.effectiveFrom);
        section.effectiveTo = safeString(section.effectiveTo || chapter.effectiveTo);
        section.sectionNumber = isDummySection
          ? (null as unknown as number)
          : ((section.sectionNumber ?? 0) as number);

        section.articles = (section.articles || []).map((article) => {
          article.id = this.ensureNodeId(article.id);
          article.title = safeString(article.title);
          article.content = safeString(article.content);
          article.effectiveFrom = safeString(article.effectiveFrom || section.effectiveFrom);
          article.effectiveTo = safeString(article.effectiveTo || section.effectiveTo);

          article.clauses = (article.clauses || []).map((clause) => {
            clause.id = this.ensureNodeId(clause.id);
            clause.clauseNumber = safeString(clause.clauseNumber);
            clause.content = safeString(clause.content);
            clause.effectiveFrom = safeString(clause.effectiveFrom || article.effectiveFrom);
            clause.effectiveTo = safeString(clause.effectiveTo || article.effectiveTo);
            return clause;
          });

          return article;
        });

        return section;
      });

      return chapter;
    });

    return doc as unknown as DocumentInfo;
  }

  // Nếu ID không hợp lệ thì cấp temp ID âm.
  private ensureNodeId(id: number | null | undefined): number {
    if (typeof id === 'number' && Number.isFinite(id)) {
      return id;
    }
    return this.nextTempId();
  }

  // Kiểm tra mục ảo.
  private isDummySection(section: SectionInfo): boolean {
    const sectionNumber = section.sectionNumber as unknown as number | null;
    const hasBlankTitle = !safeString(section.title).trim();
    return sectionNumber === null || (hasBlankTitle && section.articles.length > 0);
  }

  // Kiểm tra chương ảo trong dữ liệu runtime.
  private isDummyChapter(chapter: ChapterInfo): boolean {
    return this.isRawDummyChapter(
      (chapter as unknown as { chapterNumber: number | null }).chapterNumber,
      (chapter as unknown as { title: string | null }).title,
      (chapter as unknown as { summary: string | null }).summary,
    );
  }

  private isRawDummyChapter(
    chapterNumber: number | null | undefined,
    title: string | null | undefined,
    summary: string | null | undefined,
  ): boolean {
    return chapterNumber === null && title == null && summary == null;
  }

  private isRawDummySection(
    sectionNumber: number | null | undefined,
    title: string | null | undefined,
  ): boolean {
    return sectionNumber === null && (title == null || title === '');
  }

  // Sinh key chương.
  private chapterKey(chapterIndex: number, id: number): string {
    return `chapter:${chapterIndex}:${id}`;
  }

  // Sinh key mục.
  private sectionKey(chapterKey: string, id: number): string {
    return `${chapterKey}:section:${id}`;
  }

  // Sinh key điều.
  private articleKey(sectionKey: string, id: number): string {
    return `${sectionKey}:article:${id}`;
  }

  // Sinh key khoản/điểm.
  private clauseKey(articleKey: string, id: number): string {
    return `${articleKey}:clause:${id}`;
  }

  // Cấp temp ID âm giảm dần.
  private nextTempId(): number {
    const next = this.tempIdSeed;
    this.tempIdSeed -= 1;
    return next;
  }
}

// Utility reorder list theo from/to index.
function moveItem<T>(list: T[], fromIndex: number, toIndex: number): void {
  if (fromIndex === toIndex) return;
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) return;
  const [item] = list.splice(fromIndex, 1);
  if (!item) return;
  list.splice(toIndex, 0, item);
}

// Utility clone sâu an toàn (ưu tiên structuredClone).
function deepClone<T>(value: T): T {
  try {
    return structuredClone(value);
  } catch {
    return JSON.parse(JSON.stringify(value)) as T;
  }
}

// Utility tìm phần tử trùng trong mảng string.
function findDuplicates(items: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  items.forEach((item) => {
    if (!item) return;
    if (seen.has(item)) duplicates.add(item);
    else seen.add(item);
  });

  return Array.from(duplicates);
}

// Utility chuẩn hóa nullable string về chuỗi rỗng.
function safeString(value: string | null | undefined): string {
  return typeof value === 'string' ? value : '';
}

// Utility kiểm tra khoảng ngày con có nằm trong khoảng ngày cha hay không.
function isDateRangeWithin(
  childFrom: string,
  childTo: string,
  parentFrom: string,
  parentTo: string
): boolean {
  const childStart = new Date(childFrom).getTime();
  const childEnd = new Date(childTo).getTime();
  const parentStart = new Date(parentFrom).getTime();
  const parentEnd = new Date(parentTo).getTime();

  if (!isFinite(childStart) || !isFinite(childEnd) || !isFinite(parentStart) || !isFinite(parentEnd)) {
    return true;
  }

  return childStart >= parentStart && childEnd <= parentEnd;
}
