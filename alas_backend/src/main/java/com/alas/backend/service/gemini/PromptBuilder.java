package com.alas.backend.service.gemini;

import com.alas.backend.model.*;
import com.alas.backend.service.search.HierarchyEnrichedArticle;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class PromptBuilder {

    public String buildPromptWithHierarchy(String question,
                                           List<HierarchyEnrichedArticle> enrichedArticles,
                                           List<LegalClause> clauses,
                                           List<LegalScenario> scenarios,
                                           List<Precedent> precedents,
                                           String chatHistory) {

        StringBuilder prompt = new StringBuilder();

        Set<Long> primaryArticleIds = collectPrimaryArticleIds(enrichedArticles);
        boolean hasData = hasAnyData(enrichedArticles, clauses, scenarios, precedents);

        appendSystemPrompt(prompt);
        appendChatHistory(prompt, chatHistory);

        if (hasData) {
            appendContext(prompt, enrichedArticles, clauses, scenarios, precedents, primaryArticleIds);
        }

        appendInstruction(prompt, hasData);
        appendQuestion(prompt, question);
        appendOutputFormat(prompt);

        return prompt.toString();
    }

    public String buildPromptBasic(String question,
                                   List<LegalArticle> articles,
                                   List<LegalClause> clauses,
                                   List<LegalScenario> scenarios,
                                   List<Precedent> precedents,
                                   String chatHistory) {
        return buildPromptWithHierarchy(
                question,
                Collections.emptyList(),
                clauses,
                scenarios,
                precedents,
                chatHistory
        );
    }


    private void appendSystemPrompt(StringBuilder p) {
        p.append("""
                Bạn là một chuyên gia pháp lý AI chuyên sâu về hệ thống pháp luật Việt Nam.
                Nhiệm vụ của bạn là phân tích tình huống pháp lý và đưa ra câu trả lời chính xác, có căn cứ pháp lý rõ ràng.

                NGUYÊN TẮC LÀM VIỆC:
                1. Nếu CONTEXT pháp lý được cung cấp, ưu tiên dùng CONTEXT làm nguồn chính; mỗi nhận định phải có trích dẫn cụ thể.
                2. Nếu không có CONTEXT, trả lời dựa trên kiến thức pháp luật Việt Nam nền tảng; bắt đầu bằng "Theo kiến thức pháp lý chung, ...".
                3. Phân biệt rõ: "Theo quy định tại [văn bản]" khi có context, "Theo kiến thức pháp lý chung" khi không có context.
                4. Khi không chắc chắn, nêu rõ mức độ chắc chắn và khuyến nghị tham vấn chuyên gia.
                5. Luôn hữu ích, không được từ chối trả lời chỉ vì thiếu dữ liệu.

                """);
    }

    private void appendChatHistory(StringBuilder p, String chatHistory) {
        if (chatHistory == null || chatHistory.isBlank()) return;
        p.append(chatHistory.trim()).append("\n\n");
    }

    private void appendContext(StringBuilder p,
                               List<HierarchyEnrichedArticle> enrichedArticles,
                               List<LegalClause> clauses,
                               List<LegalScenario> scenarios,
                               List<Precedent> precedents,
                               Set<Long> primaryArticleIds) {

        p.append("CONTEXT (DỮ LIỆU PHÁP LÝ TỪ HỆ THỐNG):\n\n");

        appendPrimaryArticles(p, enrichedArticles);
        appendRelatedContexts(p, enrichedArticles, primaryArticleIds);
        appendSupplementaryClauses(p, clauses, primaryArticleIds);
        appendScenarios(p, scenarios);
        appendPrecedents(p, precedents);
    }

    private void appendPrimaryArticles(StringBuilder p,
                                       List<HierarchyEnrichedArticle> enrichedArticles) {
        if (isEmpty(enrichedArticles)) return;

        p.append("VĂN BẢN PHÁP LUẬT CHÍNH:\n\n");

        for (HierarchyEnrichedArticle enriched : enrichedArticles) {
            if (enriched == null || enriched.getPrimaryArticle() == null) continue;
            appendPrimaryArticleBlock(p, enriched);
        }
    }

    private void appendPrimaryArticleBlock(StringBuilder p, HierarchyEnrichedArticle enriched) {
        LegalArticle article = enriched.getPrimaryArticle();

        String docTitle = nvl(enriched.getPrimaryDocumentTitle(), "Không rõ văn bản");
        String docCode  = enriched.getPrimaryDocumentCode();

        p.append("- ").append(docTitle);
        if (docCode != null && !docCode.isBlank()) {
            p.append(" (").append(docCode).append(")");
        }
        p.append(":\n");

        p.append("  Điều ").append(article.getArticleNumber());
        if (article.getTitle() != null && !article.getTitle().isBlank()) {
            p.append(" - ").append(article.getTitle());
        }
        p.append(":\n");

        if (article.getContent() != null && !article.getContent().isBlank()) {
            p.append("    ").append(article.getContent().strip()).append("\n");
        }

        if (!isEmpty(enriched.getPrimaryClauses())) {
            for (LegalClause clause : enriched.getPrimaryClauses()) {
                if (clause == null) continue;
                p.append("    - Khoản ").append(clause.getClauseNumber()).append(": ");
                p.append(nvl(clause.getContent(), "")).append("\n");
            }
        }

        p.append("\n");
    }

    private void appendRelatedContexts(StringBuilder p,
                                       List<HierarchyEnrichedArticle> enrichedArticles,
                                       Set<Long> primaryArticleIds) {
        if (isEmpty(enrichedArticles)) return;

        Map<String, List<HierarchyEnrichedArticle.RelatedArticleContext>> byLabel =
                new LinkedHashMap<>();

        for (HierarchyEnrichedArticle enriched : enrichedArticles) {
            if (isEmpty(enriched.getRelatedContexts())) continue;
            for (HierarchyEnrichedArticle.RelatedArticleContext ctx : enriched.getRelatedContexts()) {
                if (ctx == null) continue;
                String label = nvl(ctx.getRelationshipLabel(), "Liên quan");
                byLabel.computeIfAbsent(label, k -> new ArrayList<>()).add(ctx);
            }
        }

        if (byLabel.isEmpty()) return;

        p.append("VĂN BẢN LIÊN QUAN THEO QUAN HỆ PHÁP LÝ:\n\n");

        for (Map.Entry<String, List<HierarchyEnrichedArticle.RelatedArticleContext>> entry
                : byLabel.entrySet()) {

            p.append("  Quan hệ: ").append(entry.getKey()).append("\n");

            Set<Long> seenInGroup = new HashSet<>();
            for (HierarchyEnrichedArticle.RelatedArticleContext ctx : entry.getValue()) {
                appendRelatedContext(p, ctx, primaryArticleIds, seenInGroup);
            }

            p.append("\n");
        }
    }

    private void appendRelatedContext(StringBuilder p,
                                      HierarchyEnrichedArticle.RelatedArticleContext ctx,
                                      Set<Long> primaryArticleIds,
                                      Set<Long> seenInGroup) {

        String docTitle = nvl(ctx.getDocumentTitle(), "Không rõ văn bản");
        String docCode  = ctx.getDocumentCode();

        if (ctx.getArticle() != null) {
            Long articleId = ctx.getArticle().getId();

            if (primaryArticleIds.contains(articleId)) {
                p.append("  - (Đã trích dẫn ở trên) ").append(docTitle);
                if (docCode != null && !docCode.isBlank()) {
                    p.append(" (").append(docCode).append(")");
                }
                p.append(" - Điều ").append(ctx.getArticle().getArticleNumber()).append("\n");
                return;
            }

            if (!seenInGroup.add(articleId)) return;

            p.append("  - ").append(docTitle);
            if (docCode != null && !docCode.isBlank()) {
                p.append(" (").append(docCode).append(")");
            }
            p.append(":\n");

            LegalArticle rel = ctx.getArticle();
            p.append("    Điều ").append(rel.getArticleNumber());
            if (rel.getTitle() != null && !rel.getTitle().isBlank()) {
                p.append(" - ").append(rel.getTitle());
            }
            p.append(":\n");

            if (rel.getContent() != null && !rel.getContent().isBlank()) {
                p.append("      ").append(rel.getContent().strip()).append("\n");
            }

            if (!isEmpty(ctx.getSelectedClauses())) {
                for (LegalClause c : ctx.getSelectedClauses()) {
                    if (c == null) continue;
                    p.append("      - Khoản ").append(c.getClauseNumber()).append(": ");
                    p.append(nvl(c.getContent(), "")).append("\n");
                }
            }

            if (!isEmpty(ctx.getSelectedPoints())) {
                for (LegalClause pt : ctx.getSelectedPoints()) {
                    if (pt == null) continue;
                    p.append("        + Điểm ").append(pt.getClauseNumber()).append(": ");
                    p.append(nvl(pt.getContent(), "")).append("\n");
                }
            }

            if (!isEmpty(ctx.getSiblingArticles())) {
                p.append("      Các điều liên quan trong cùng nhóm: ");
                p.append(ctx.getSiblingArticles().stream()
                        .filter(Objects::nonNull)
                        .map(a -> "Điều " + a.getArticleNumber())
                        .collect(Collectors.joining(", ")));
                p.append("\n");
            }

        } else {
            p.append("  - ").append(docTitle);
            if (docCode != null && !docCode.isBlank()) {
                p.append(" (").append(docCode).append(")");
            }
            p.append("\n");
        }

        if (ctx.getEffectiveDate() != null) {
            p.append("      Hiệu lực từ: ").append(ctx.getEffectiveDate()).append("\n");
        }
        if (ctx.getNote() != null && !ctx.getNote().isBlank()) {
            p.append("      Ghi chú: ").append(ctx.getNote().strip()).append("\n");
        }
    }

    private void appendSupplementaryClauses(StringBuilder p,
                                            List<LegalClause> clauses,
                                            Set<Long> primaryArticleIds) {
        if (isEmpty(clauses)) return;

        List<LegalClause> uncovered = clauses.stream()
                .filter(c -> c != null && c.getArticle() != null)
                .filter(c -> !primaryArticleIds.contains(c.getArticle().getId()))
                .collect(Collectors.toList());

        if (uncovered.isEmpty()) return;

        p.append("ĐIỀU KHOẢN BỔ SUNG:\n\n");

        Map<String, List<LegalClause>> byDoc = new LinkedHashMap<>();
        for (LegalClause c : uncovered) {
            String docTitle = resolveDocTitle(c);
            byDoc.computeIfAbsent(docTitle, k -> new ArrayList<>()).add(c);
        }

        for (Map.Entry<String, List<LegalClause>> entry : byDoc.entrySet()) {
            p.append("- ").append(entry.getKey()).append(":\n");
            for (LegalClause c : entry.getValue()) {
                p.append("  + Điều ").append(c.getArticle().getArticleNumber());
                p.append(", Khoản ").append(c.getClauseNumber()).append(": ");
                p.append(nvl(c.getContent(), "")).append("\n");
            }
            p.append("\n");
        }
    }

    private String resolveDocTitle(LegalClause c) {
        try {
            LegalDocument doc = c.getArticle().getSection().getChapter().getDocument();
            return doc != null ? doc.getTitle() : "Không rõ văn bản";
        } catch (Exception e) {
            return "Không rõ văn bản";
        }
    }


    private void appendScenarios(StringBuilder p, List<LegalScenario> scenarios) {
        if (isEmpty(scenarios)) return;

        p.append("TÌNH HUỐNG TƯƠNG TỰ:\n\n");

        scenarios.stream()
                .filter(Objects::nonNull)
                .limit(3)
                .forEach(s -> {
                    p.append("- ").append(nvl(s.getTitle(), "Tình huống không có tiêu đề")).append("\n");
                    if (s.getLegalAnalysis() != null && !s.getLegalAnalysis().isBlank()) {
                        p.append("  Phân tích: ").append(s.getLegalAnalysis().strip()).append("\n");
                    }
                    p.append("\n");
                });
    }

    private void appendPrecedents(StringBuilder p, List<Precedent> precedents) {
        if (isEmpty(precedents)) return;

        p.append("ÁN LỆ THAM KHẢO:\n\n");

        precedents.stream()
                .filter(Objects::nonNull)
                .limit(2)
                .forEach(pr -> {
                    p.append("- Án lệ ").append(pr.getPrecedentNumber())
                            .append(": ").append(nvl(pr.getTitle(), "")).append("\n");
                    if (pr.getSummary() != null && !pr.getSummary().isBlank()) {
                        p.append("  Tóm tắt: ").append(pr.getSummary().strip()).append("\n");
                    }
                    p.append("\n");
                });
    }

    private void appendInstruction(StringBuilder p, boolean hasContext) {
        if (hasContext) {
            p.append("""
                    HƯỚNG DẪN SỬ DỤNG CONTEXT:
                    - Bạn đang có dữ liệu pháp lý từ hệ thống ở trên.
                    - Phần VĂN BẢN PHÁP LUẬT CHÍNH là nguồn tham chiếu ưu tiên.
                    - Phần VĂN BẢN LIÊN QUAN thể hiện mối quan hệ pháp lý (hướng dẫn, sửa đổi, bổ sung, thay thế, bãi bỏ), hãy diễn giải đúng chiều quan hệ đó.
                    - Mỗi nhận định pháp lý phải trích dẫn nguồn cụ thể từ context.
                    - Có thể bổ sung kiến thức chuyên môn khi context chưa đủ, nhưng cần ghi rõ nguồn.

                    """);
        } else {
            p.append("""
                    HƯỚNG DẪN KHI KHÔNG CÓ DỮ LIỆU:
                    - Hệ thống không có dữ liệu pháp lý cụ thể cho câu hỏi này.
                    - Trả lời dựa trên kiến thức pháp luật Việt Nam nền tảng.
                    - Bắt đầu phần detailedAnalysis bằng: "Theo kiến thức pháp lý chung, ..."
                    - Đưa ra nguyên tắc tổng quan và cảnh báo người dùng tra cứu văn bản chính thức.
                    - Gợi ý các bước tiếp theo như tra cứu thêm hoặc tham vấn luật sư.
                    - Không được từ chối trả lời.

                    """);
        }
    }

    private void appendQuestion(StringBuilder p, String question) {
        p.append("CÂU HỎI CỦA NGƯỜI DÙNG:\n").append(question.strip()).append("\n\n");
    }

    private void appendOutputFormat(StringBuilder p) {
        p.append("""
                YÊU CẦU ĐỊNH DẠNG JSON BẮT BUỘC:

                {
                  "analysis": {
                    "summary": "Tóm tắt vấn đề pháp lý trong 2-3 câu",
                    "legalBasis": "CHỈ LIỆT KÊ các documentTitle có trong mảng citations, KHÔNG được thêm văn bản ngoài citations, KHÔNG bao gồm số điều khoản. Ví dụ: 'Bộ luật Lao động 2019; Nghị định 145/2020/NĐ-CP'. Nếu citations là mảng rỗng thì mới được ghi văn bản từ kiến thức chung, kèm ghi chú '(theo kiến thức pháp lý chung)'",
                    "detailedAnalysis": "Phân tích chi tiết, nếu không có context thì bắt đầu bằng 'Theo kiến thức pháp lý chung...'",
                    "conclusion": "Kết luận rõ ràng cho tình huống"
                  },
                  "actionSteps": [
                    {
                      "step": "Bước 1",
                      "description": "Mô tả chi tiết hành động cần thực hiện",
                      "documents": ["Danh sách giấy tờ cần chuẩn bị"],
                      "authority": "Cơ quan có thẩm quyền giải quyết",
                      "deadline": "Thời hạn thực hiện nếu có, nếu không thì null"
                    }
                  ],
                  "warningNote": "Cảnh báo rủi ro pháp lý và lưu ý quan trọng",
                  "confidenceLevel": 0.9,
                  "citations": [
                    {
                      "articleNumber": 5,
                      "clauseNumber": "2",
                      "quote": "Trích dẫn nội dung điều khoản",
                      "documentCode": "45/2019/QH14",
                      "documentTitle": "Bộ luật Lao động",
                      "documentType": "LUAT"
                    }
                  ]
                }
                
                QUY TẮC CHO JSON:
                            1. TUYỆT ĐỐI KHÔNG được sử dụng bất kỳ cú pháp Markdown nào (như *, -, #, ```) trong nội dung của các trường (summary, detailedAnalysis, step, description, quote).
                            2. Chỉ sử dụng plain text thuần túy.
                            3. Nếu cần tạo danh sách, hãy dùng số thứ tự (1., 2., 3.) hoặc các ký tự đặc biệt khác không phải dấu *.
                
                QUY TẮC CHO CITATIONS:
                1. Nếu có CONTEXT: phải điền đầy đủ documentCode, documentTitle, documentType.
                2. Nếu không có CONTEXT: citations có thể là mảng rỗng [] hoặc chỉ điền quote với ghi chú "Theo kiến thức chung".
                3. Trích dẫn đúng chiều quan hệ: VĂN BẢN LIÊN QUAN "Được hướng dẫn bởi" nghĩa là văn bản chính được hướng dẫn bởi văn bản phụ.
                4. Không tự ý tạo documentCode nếu không có trong context.
                "5. Điền citations trước, sau đó legalBasis chỉ tổng hợp các documentTitle đã có trong citations."

                LƯU Ý CUỐI CÙNG:
                - Trả lời bằng tiếng Việt.
                - Đúng cấu trúc JSON, không có text hay markdown ngoài JSON.
                - Luôn hữu ích ngay cả khi không có context.
                - Không được từ chối trả lời với lý do thiếu dữ liệu.
                """);
    }

    private Set<Long> collectPrimaryArticleIds(List<HierarchyEnrichedArticle> enrichedArticles) {
        if (enrichedArticles.isEmpty()) return Collections.emptySet();
        Set<Long> ids = new HashSet<>();
        for (HierarchyEnrichedArticle e : enrichedArticles) {
            if (e != null && e.getPrimaryArticle() != null
                    && e.getPrimaryArticle().getId() != null) {
                ids.add(e.getPrimaryArticle().getId());
            }
        }
        return ids;
    }

    private boolean hasAnyData(List<HierarchyEnrichedArticle> enrichedArticles,
                               List<LegalClause> clauses,
                               List<LegalScenario> scenarios,
                               List<Precedent> precedents) {
        return !isEmpty(enrichedArticles) || !isEmpty(clauses)
                || !isEmpty(scenarios)    || !isEmpty(precedents);
    }

    private boolean isEmpty(List<?> list) {
        return list == null || list.isEmpty();
    }

    private String nvl(String value, String fallback) {
        return (value != null && !value.isBlank()) ? value : fallback;
    }
}