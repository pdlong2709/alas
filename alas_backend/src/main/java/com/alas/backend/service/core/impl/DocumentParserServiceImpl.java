package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.DocumentElementType;
import com.alas.backend.common.enums.DocumentType;
import com.alas.backend.dto.request.lawRequest.DocumentElement;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.service.core.DocumentParserService;
import com.alas.backend.service.ocr.AzureVisionOcrService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Slf4j
@RequiredArgsConstructor
public class DocumentParserServiceImpl implements DocumentParserService {

    // Chỉ nhận diện tiêu đề cấu trúc khi xuất hiện ở đầu đoạn.
    private static final Pattern CHAPTER_PATTERN = Pattern.compile("(?i)^Chương\\s+([IVXLCDM]+)(?:[.:\\s]+(.*))?$");
    private static final Pattern SECTION_PATTERN = Pattern.compile("(?i)^Mục\\s+(\\d+)(?:[.:\\s]+(.*))?$");
    private static final Pattern ARTICLE_PATTERN = Pattern.compile("(?i)^Điều\\s+(\\d+)(?:[.:\\s]+(.*))?$");
    private static final Pattern CLAUSE_PATTERN = Pattern.compile("^(\\d+)[.)]\\s*(.*)$");
    private static final Pattern POINT_PATTERN = Pattern.compile("^([a-zđ])[).]\\s*(.*)$", Pattern.CASE_INSENSITIVE);

    // Bỏ toàn bộ phần mở đầu và chỉ bắt đầu dựng cây từ Chương đầu tiên.
    private static final Pattern FIRST_CHAPTER_INLINE_PATTERN = Pattern.compile("(?i)\\bChương\\s+[IVXLCDM]+\\b");
    // Bắt điểm bắt đầu phần cấu trúc chính trong trường hợp văn bản không có Chương.
    private static final Pattern FIRST_STRUCTURE_INLINE_PATTERN = Pattern.compile(
            "(?i)\\b(?:Chương\\s+[IVXLCDM]+|Mục\\s+\\d+|Điều\\s+\\d+)\\b");

    // Regex phục vụ bóc tách metadata (ưu tiên phần header, sau đó fallback toàn văn).
    private static final Pattern DOCUMENT_CODE_PATTERN = Pattern.compile(
            "(?iu)\\bSố\\s*[:：]\\s*([0-9]{1,4}/[0-9]{4}/[\\p{L}0-9-]+)");
    private static final Pattern DOCUMENT_CODE_FALLBACK_PATTERN = Pattern.compile(
            "(?iu)\\b([0-9]{1,4}/[0-9]{4}/[\\p{L}0-9-]+)\\b");
    private static final Pattern LEGAL_TITLE_START_PATTERN = Pattern.compile(
            "(?iu)\\b(HIẾN\\s+PHÁP|BỘ\\s+LUẬT|PHÁP\\s+LỆNH|NGHỊ\\s+ĐỊNH|NGHỊ\\s+QUYẾT|QUYẾT\\s+ĐỊNH|THÔNG\\s+TƯ|LUẬT)\\b");
    private static final Pattern TITLE_STOP_PATTERN = Pattern.compile(
            "(?iu)\\b(Căn\\s+cứ|Theo\\s+đề\\s+nghị|Chương\\s+[IVXLCDM]+|Điều\\s+\\d+)\\b");
    private static final Pattern VIETNAMESE_DATE_PATTERN = Pattern.compile(
            "(?iu)ngày\\s*(\\d{1,2})\\s*tháng\\s*(\\d{1,2})\\s*năm\\s*(\\d{4})");
    // Ưu tiên lấy ngày hiệu lực trong Điều có tiêu đề "Hiệu lực thi hành".
    private static final Pattern EFFECTIVE_ARTICLE_BLOCK_PATTERN = Pattern.compile(
            "(?ius)Điều\\s+\\d+[\\.:\\s]+Hiệu\\s*lực\\s*thi\\s*hành(.*?)(?=(?:Điều\\s+\\d+[\\.:\\s])|$)");
    private static final Pattern EFFECTIVE_DATE_PATTERN = Pattern.compile(
            "(?ius)có\\s+hiệu\\s+lực(?:\\s+thi\\s+hành)?[^\\d]{0,80}ngày\\s*(\\d{1,2})\\s*tháng\\s*(\\d{1,2})\\s*năm\\s*(\\d{4})");

    // Loại bỏ hậu tố kết thúc văn bản dạng "/." ở cuối câu.
    private static final Pattern TERMINAL_END_MARKER_PATTERN = Pattern.compile("(?iu)\\s*/\\.$");

    // Lọc line chỉ là số trang hoặc ký tự nhiễu OCR.
    private static final Pattern OCR_PAGE_NUMBER_PATTERN = Pattern.compile("^[\\-–—_\\s]*\\d{1,4}[\\-–—_\\s]*$");
    private static final Pattern OCR_NOISE_ONLY_PATTERN = Pattern.compile("^[\\-–—_.,:;|~`'\\s]+$");
    // Chuẩn hóa lỗi marker đầu dòng như '. Chương V' hoặc '- 2. ...'.
    private static final Pattern OCR_LEADING_MARKER_NOISE_PATTERN = Pattern.compile(
            "^[\\-–—_.,:;|~`'\\s]+(?=(?:Chương\\b|Mục\\s+\\d+|Điều\\s+\\d+|\\d+[.)]\\s*))",
            Pattern.CASE_INSENSITIVE);

    private final AzureVisionOcrService azureVisionService;

    @Value("${document-parser.pdf.force-ocr}")
    private boolean forceOcrForPdf;

    @Value("${document-parser.ocr.dpi}")
    private int ocrDpi;

    // Cấu hình chống vượt giới hạn gói Azure F0 (khoảng 20 trang/phút).
    @Value("${document-parser.ocr.azure.min-interval-ms}")
    private long azureMinIntervalMs;

    @Value("${document-parser.ocr.azure.retry-max-attempts}")
    private int azureRetryMaxAttempts;

    @Value("${document-parser.ocr.azure.retry-delay-ms}")
    private long azureRetryDelayMs;

    @Value("${document-parser.ocr.azure.retry-backoff-multiplier}")
    private double azureRetryBackoffMultiplier;

    /**
     * Parse file và phát tiến độ theo trang khi có listener.
     */
    private List<DocumentElement> parse(MultipartFile file, DocumentParserService.PageProgressListener progressListener) {
        try {
            String filename = file.getOriginalFilename();
            if (filename == null || filename.isBlank()) {
                throw new RuntimeException("Invalid filename");
            }

            String lowerName = filename.toLowerCase(Locale.ROOT);
            if (lowerName.endsWith(".docx")) {
                if (progressListener != null) {
                    progressListener.onPageProgress(1, 1);
                }
                return parseDocx(file);
            }
            if (lowerName.endsWith(".pdf")) {
                return parsePdf(file, progressListener);
            }
            throw new RuntimeException("Unsupported file format");
        } catch (Exception e) {
            throw new RuntimeException("Parse file failed", e);
        }
    }

    /**
     * Đọc file Word và chuyển từng phần tử body thành `DocumentElement`:
     * - Paragraph -> TEXT
     * - Table -> TABLE (đã convert HTML để preview)
     */
    private List<DocumentElement> parseDocx(MultipartFile file) throws Exception {
        List<DocumentElement> elements = new ArrayList<>();
        try (XWPFDocument doc = new XWPFDocument(file.getInputStream())) {

            for (IBodyElement element : doc.getBodyElements()) {
                if (element instanceof XWPFParagraph para) {
                    String text = para.getText().trim();
                    if (!text.isEmpty()) {
                        elements.add(new DocumentElement(DocumentElementType.TEXT, text));
                    }
                } else if (element instanceof XWPFTable table) {
                    String htmlTable = convertTableToHtml(table);
                    elements.add(new DocumentElement(DocumentElementType.TABLE, htmlTable));
                }
            }
        }
        return elements;
    }

    /**
     * Convert bảng Word sang HTML đơn giản để FE có thể render trực tiếp trong preview.
     */
    private String convertTableToHtml(XWPFTable table) {
        StringBuilder html = new StringBuilder("<table border='1' style='border-collapse:collapse; width:100%;'>");
        for (XWPFTableRow row : table.getRows()) {
            html.append("<tr>");
            for (XWPFTableCell cell : row.getTableCells()) {
                html.append("<td style='padding: 5px;'>").append(cell.getText().trim()).append("</td>");
            }
            html.append("</tr>");
        }
        html.append("</table>");
        return html.toString();
    }

    /**
     * Parse PDF:
     * - Ưu tiên đọc text-layer nếu file PDF có chữ thật
     * - Fallback sang Azure OCR nếu PDF dạng scan/ảnh
     */
    private List<DocumentElement> parsePdf(MultipartFile file, DocumentParserService.PageProgressListener progressListener) throws Exception {
        List<DocumentElement> elements = new ArrayList<>();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            int totalPages = Math.max(1, document.getNumberOfPages());
            if (progressListener != null) {
                progressListener.onPageProgress(0, totalPages);
            }

            if (!forceOcrForPdf) {
                try {
                    PDFTextStripper stripper = new PDFTextStripper();
                    List<String> textLines = splitNonEmptyLines(stripper.getText(document));
                    if (!textLines.isEmpty()) {
                        addTextElements(elements, textLines);
                        if (progressListener != null) {
                            progressListener.onPageProgress(totalPages, totalPages);
                        }
                        return elements;
                    }
                } catch (Exception ex) {
                    log.warn("Lỗi đọc lớp text gốc của PDF, sẽ chuyển sang OCR: {}", ex.getMessage());
                }
            }

            PDFRenderer pdfRenderer = new PDFRenderer(document);
            long[] lastAzureRequestAtRef = new long[]{0L};
            int processedPages = 0;

            // OCR theo từng trang để tránh lỗi một trang làm dừng cả tài liệu.
            for (int page = 0; page < totalPages; page++) {
                try {
                    BufferedImage image = pdfRenderer.renderImageWithDPI(page, ocrDpi, ImageType.RGB);
                    try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                        ImageIO.write(image, "png", baos);
                        String pageText = extractPageTextWithRetryAndThrottle(
                                baos.toByteArray(),
                                page,
                                totalPages,
                                lastAzureRequestAtRef);

                        if (pageText != null && !pageText.isBlank()) {
                            addTextElements(elements, splitNonEmptyLines(pageText));
                        }
                    }
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw ie;
                } catch (Exception e) {
                    // Không để lỗi 1 trang làm fail toàn bộ file.
                    log.error("Lỗi OCR tại trang {}: {}", page + 1, e.getMessage());
                } finally {
                    processedPages++;
                    if (progressListener != null) {
                        progressListener.onPageProgress(processedPages, totalPages);
                    }
                }
            }
        }

        return elements;
    }

    /**
     * Gọi OCR Azure có throttle + retry:
     * - Throttle để không vượt tốc độ gói F0
     * - Retry với backoff khi trang bị lỗi tạm thời (rate-limit/network)
     */
    private String extractPageTextWithRetryAndThrottle(
            byte[] imageBytes,
            int pageIndex,
            int totalPages,
            long[] lastAzureRequestAtRef) throws Exception {

        int maxAttempts = Math.max(1, azureRetryMaxAttempts);
        long delayMs = Math.max(200L, azureRetryDelayMs);
        double backoff = Math.max(1.0d, azureRetryBackoffMultiplier);

        Exception lastException = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            waitForAzureRateLimit(lastAzureRequestAtRef);
            try {
                String pageText = azureVisionService.extractTextFromImage(imageBytes);
                lastAzureRequestAtRef[0] = System.currentTimeMillis();
                log.info("OCR trang {}/{} thành công ở lần thử {}", pageIndex + 1, totalPages, attempt);
                return pageText;
            } catch (Exception ex) {
                lastAzureRequestAtRef[0] = System.currentTimeMillis();
                lastException = ex;

                if (attempt >= maxAttempts) {
                    break;
                }

                log.warn(
                        "OCR trang {}/{} lỗi ở lần thử {}: {}. Chờ {} ms để thử lại...",
                        pageIndex + 1,
                        totalPages,
                        attempt,
                        ex.getMessage(),
                        delayMs);

                Thread.sleep(delayMs);
                delayMs = Math.round(delayMs * backoff);
            }
        }

        throw lastException == null ? new RuntimeException("OCR failed without specific exception") : lastException;
    }

    /**
     * Chờ đủ khoảng cách giữa 2 request OCR liên tiếp để hạn chế dính rate-limit.
     */
    private void waitForAzureRateLimit(long[] lastAzureRequestAtRef) throws InterruptedException {
        long minInterval = Math.max(0L, azureMinIntervalMs);
        long lastAt = lastAzureRequestAtRef[0];
        if (lastAt <= 0L || minInterval == 0L) {
            return;
        }

        long elapsed = System.currentTimeMillis() - lastAt;
        if (elapsed >= minInterval) {
            return;
        }

        long waitMs = minInterval - elapsed;
        log.debug("Throttle OCR: chờ {} ms trước request tiếp theo", waitMs);
        Thread.sleep(waitMs);
    }

    /**
     * Tách text OCR thành các dòng không rỗng và chuẩn hóa khoảng trắng.
     * Sau đó gộp các dòng bị wrap do giới hạn chiều ngang ảnh.
     */
    private List<String> splitNonEmptyLines(String text) {
        List<String> normalizedLines = new ArrayList<>();
        if (text == null || text.isBlank()) {
            return normalizedLines;
        }

        for (String line : text.split("\\r?\\n|<br/>")) {
            String normalized = normalizeWhitespace(line);
            if (normalized.isEmpty()) {
                continue;
            }

            // Chuẩn hóa lỗi OCR ở đầu marker trước khi parser regex xử lý.
            normalized = normalizeOcrMarkerPrefix(normalized);
            if (isIgnorableOcrLine(normalized)) {
                continue;
            }

            normalizedLines.add(normalized);
        }

        return mergeWrappedOcrLines(normalizedLines);
    }

    private String normalizeOcrMarkerPrefix(String line) {
        String normalized = normalizeWhitespace(line);
        if (normalized.isEmpty()) {
            return normalized;
        }

        // Luôn bỏ dấu '.' ở đầu dòng (ví dụ: ". Chương", ". abc").
        normalized = normalized.replaceFirst("^\\.+\\s*", "");

        // Xóa nhiễu trước marker cấu trúc pháp lý.
        normalized = OCR_LEADING_MARKER_NOISE_PATTERN.matcher(normalized).replaceFirst("");

        // Chỉ coi "- 2." (dấu '-' đứng trước số) là trường hợp đặc thù.
        normalized = normalized.replaceFirst("^[\\-–—]\\s*(?=\\d+[.)])", "");

        return normalizeWhitespace(normalized);
    }

    private boolean isIgnorableOcrLine(String line) {
        if (line == null || line.isBlank()) {
            return true;
        }

        // Bỏ dòng chỉ là số trang hoặc nhiễu dấu câu/đường kẻ OCR.
        return OCR_PAGE_NUMBER_PATTERN.matcher(line).matches()
                || OCR_NOISE_ONLY_PATTERN.matcher(line).matches();
    }

    /**
     * Merge các dòng bị wrap do giới hạn chiều ngang ảnh.
     * - Giữ nguyên ngắt đoạn thật (hard break) giữa các câu.
     * - Nối liền các dòng con lại với nhau.
     */
    private List<String> mergeWrappedOcrLines(List<String> lines) {
        List<String> merged = new ArrayList<>();
        if (lines == null || lines.isEmpty()) {
            return merged;
        }

        for (String current : lines) {
            if (merged.isEmpty()) {
                merged.add(current);
                continue;
            }

            String previous = merged.get(merged.size() - 1);
            if (shouldKeepHardBreak(previous, current)) {
                merged.add(current);
                continue;
            }

            // Nếu dòng trước kết thúc bằng dấu gạch nối, nối liền không thêm khoảng trắng.
            if (previous.endsWith("-")) {
                // Loại bỏ dấu gạch nối và nối liền từ trước và sau.
                String glued = previous.substring(0, previous.length() - 1) + current;
                merged.set(merged.size() - 1, normalizeWhitespace(glued));
            } else {
                merged.set(merged.size() - 1, normalizeWhitespace(previous + " " + current));
            }
        }

        return merged;
    }

    /**
     * Quyết định có giữ xuống dòng thật (hard break) hay gộp với dòng trước.
     */
    private boolean shouldKeepHardBreak(String previous, String current) {
        if (isStructureMarkerLine(current)) {
            return true;
        }

        // Giữ ngắt cứng khi khả năng cao là kết đoạn thật.
        if (previous.endsWith(".") || previous.endsWith("!") || previous.endsWith("?") || previous.endsWith(":")) {
            return true;
        }

        // Mở trích dẫn/danh sách ở dòng mới.
        if (current.startsWith("\"") || current.startsWith("“") || current.startsWith("(")) {
            return true;
        }

        // Dòng trước rất ngắn + dòng sau mở đầu in hoa: thường là heading.
        return
//                previous.length() <= 12 &&
                Character.isUpperCase(current.charAt(0));
    }

    /**
     * Nhận diện dòng bắt đầu một cấu trúc pháp lý mới (Chương/Mục/Điều/Khoản/Điểm).
     * Các dòng này luôn phải được giữ ngắt để parser cây không bị dính node.
     */
    private boolean isStructureMarkerLine(String line) {
        String normalized = normalizeWhitespace(line);
        if (normalized.isEmpty()) {
            return false;
        }

        return CHAPTER_PATTERN.matcher(normalized).matches()
                || SECTION_PATTERN.matcher(normalized).matches()
                || ARTICLE_PATTERN.matcher(normalized).matches()
                || CLAUSE_PATTERN.matcher(normalized).matches()
                || POINT_PATTERN.matcher(normalized).matches();
    }

    /**
     * Đưa các dòng text đã chuẩn hóa vào danh sách phần tử thô để dựng cây.
     */
    private void addTextElements(List<DocumentElement> elements, List<String> lines) {
        for (String line : lines) {
            if (!line.isBlank()) {
                elements.add(new DocumentElement(DocumentElementType.TEXT, line));
            }
        }
    }

    /**
     * API parse-tree chính:
     * 1) validate input
     * 2) parse phần tử thô từ file
     * 3) bóc metadata văn bản
     * 4) dựng cây Chương/Mục/Điều/Khoản/Điểm
     */
    @Override
    public LawByStatusResponse.DocumentInfo parseToTree(MultipartFile file) {
        return parseToTree(file, null);
    }

    @Override
    public LawByStatusResponse.DocumentInfo parseToTree(MultipartFile file, DocumentParserService.PageProgressListener progressListener) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        List<DocumentElement> elements = parse(file, progressListener);
        if (elements.isEmpty()) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        // Luồng xử lý: parse phần tử thô -> bóc metadata -> dựng cây cấu trúc.
        DocumentMetadata metadata = extractDocumentMetadata(elements);
        LawByStatusResponse.DocumentInfo parsedTree = buildTree(elements);

        parsedTree.setDocumentType(inferDocumentType(metadata.documentCode(), metadata.title()));
        parsedTree.setDocumentCode(metadata.documentCode());
        parsedTree.setTitle(metadata.title());
        parsedTree.setIssuingBody(metadata.issuingBody());
        parsedTree.setIssueDate(metadata.issueDate());
        parsedTree.setEffectiveDate(metadata.effectiveDate());

        return parsedTree;
    }

    /**
     * Bóc metadata mức tài liệu: Lấy từ cả TEXT và TABLE (bóc thẻ HTML)
     * Vì Header (Quốc hiệu, Số hiệu văn bản) thường được đặt trong Table ẩn.
     */
    private DocumentMetadata extractDocumentMetadata(List<DocumentElement> elements) {
        List<String> textLines = new ArrayList<>();

        for (DocumentElement element : elements) {
            if (element == null || element.getContent() == null) {
                continue;
            }

            String content = element.getContent();

            // Nếu là TABLE (đã convert HTML), gỡ bỏ toàn bộ thẻ HTML để lấy Text thô
            if (element.getType() == DocumentElementType.TABLE) {
                content = content.replaceAll("<[^>]+>", " "); // Biến <td>...</td> thành khoảng trắng
            }

            String normalized = normalizeWhitespace(content);
            if (!normalized.isEmpty()) {
                textLines.add(normalized);
            }
        }

        String fullText = String.join("\n", textLines);
        // Header thường nằm trước Chương I, chứa code/title/cơ quan/ngày ban hành.
        String headerText = textBeforeFirstChapter(fullText);

        String documentCode = extractDocumentCode(headerText, fullText);
        String title = extractTitle(headerText, fullText);
        String issuingBody = extractIssuingBody(headerText, fullText);
        LocalDate issueDate = extractIssueDate(headerText, fullText);
        LocalDate effectiveDate = extractEffectiveDate(fullText);

        return new DocumentMetadata(documentCode, title, issuingBody, issueDate, effectiveDate);
    }

    /**
     * Lấy mã văn bản theo mức độ ưu tiên (từ chặt -> lỏng):
     * 1) Regex có tiền tố "Số:" trong `headerScope`
     * 2) Regex có tiền tố "Số:" trong toàn `headerText`
     * 3) Regex fallback (không cần "Số:") trong `headerScope`
     * 4) Regex fallback trong toàn văn.
     *
     * Giải thích thiết kế:
     * - `headerScope` đã cắt trước phần "Căn cứ...", giúp giảm bắt nhầm số luật viện dẫn.
     * - Nếu nhánh trước không khớp, nhánh sau sẽ mở rộng phạm vi hoặc nới lỏng điều kiện regex.
     */
    private String extractDocumentCode(String headerText, String fullText) {
        // Bước 0: co phạm vi về phần đầu văn bản (trước preamble) để tăng độ chính xác.
        String headerScope = cutAtFirstTitleStop(normalizeWhitespace(headerText));

        // Nhánh 1 (ưu tiên cao nhất): chỉ nhận mã đi sau "Số:" trong headerScope.
        // Nhánh này fail khi:
        // - Văn bản không ghi "Số:" đúng chuẩn
        // - "Số:" nằm sau mốc cắt TITLE_STOP_PATTERN
        Matcher matcher = DOCUMENT_CODE_PATTERN.matcher(headerScope);
        if (matcher.find()) {
            return matcher.group(1).trim().toUpperCase(Locale.ROOT);
        }

        // Nhánh 2: vẫn yêu cầu "Số:" nhưng mở rộng sang toàn bộ headerText.
        // Dùng khi nhánh 1 fail do mốc cắt sớm hoặc format header không chuẩn.
        matcher = DOCUMENT_CODE_PATTERN.matcher(normalizeWhitespace(headerText));
        if (matcher.find()) {
            return matcher.group(1).trim().toUpperCase(Locale.ROOT);
        }

        // Nhánh 3: bỏ yêu cầu tiền tố "Số:" (fallback regex) trong headerScope.
        // Dùng cho tài liệu OCR/lỗi format khiến mất chữ "Số" nhưng vẫn còn dạng mã 123/2025/NĐ-CP.
        matcher = DOCUMENT_CODE_FALLBACK_PATTERN.matcher(headerScope);
        if (matcher.find()) {
            return matcher.group(1).trim().toUpperCase(Locale.ROOT);
        }

        // Nhánh 4 (cuối cùng): fallback trong toàn văn.
        // Chỉ chạy khi cả 3 nhánh trước đều fail; độ recall cao hơn nhưng dễ bắt nhầm số viện dẫn hơn.
        matcher = DOCUMENT_CODE_FALLBACK_PATTERN.matcher(fullText);
        if (matcher.find()) {
            return matcher.group(1).trim().toUpperCase(Locale.ROOT);
        }

        // Không tìm được mã theo mọi mức ưu tiên.
        return null;
    }

    /**
     * Tách title tài liệu:
     * - Dò từ khóa loại văn bản (Luật/Nghị định/Thông tư...)
     * - Lấy cụm từ vị trí xuất hiện cuối trong vùng đầu (tránh nhặt nhầm tiêu ngữ)
     * - Nếu thất bại mới fallback theo dữ liệu gần Chương đầu tiên
     */
    private String extractTitle(String headerText, String fullText) {
        String normalizedHeader = normalizeWhitespace(headerText).toUpperCase(Locale.ROOT);
        String titleScope = cutAtFirstTitleStop(normalizedHeader);

        // Lấy cụm tiêu đề từ lần xuất hiện cuối của loại văn bản trong phần đầu.
        Matcher typeMatcher = LEGAL_TITLE_START_PATTERN.matcher(titleScope);
        int lastStart = -1;
        while (typeMatcher.find()) {
            lastStart = typeMatcher.start();
        }
        if (lastStart >= 0) {
            String title = titleScope.substring(lastStart).trim();
            if (!title.isEmpty()) {
                return title;
            }
        }

        // Fallback cuối cùng cho file lỗi định dạng, thiếu khối tiêu đề chuẩn.
        String firstChapterLine = textFromFirstChapter(fullText);
        if (!firstChapterLine.isEmpty()) {
            Matcher chapterMatcher = CHAPTER_PATTERN.matcher(firstChapterLine);
            if (chapterMatcher.matches()) {
                String chapterTitle = chapterMatcher.group(2);
                if (chapterTitle != null && !chapterTitle.isBlank()) {
                    return chapterTitle.trim().toUpperCase(Locale.ROOT);
                }
            }
        }
        return null;
    }

    /**
     * Xác định cơ quan ban hành bằng heuristic từ khóa trong header + full text.
     */
    private String extractIssuingBody(String headerText, String fullText) {
        String merged = normalizeWhitespace(headerText + " " + fullText).toUpperCase(Locale.ROOT);
        if (merged.contains("QUỐC HỘI")) {
            return "QUỐC HỘI";
        }
        if (merged.contains("CHÍNH PHỦ")) {
            return "CHÍNH PHỦ";
        }
        if (merged.contains("BỘ TRƯỞNG")) {
            return "BỘ TRƯỞNG";
        }
        if (merged.contains("TÒA ÁN NHÂN DÂN TỐI CAO")) {
            return "TÒA ÁN NHÂN DÂN TỐI CAO";
        }
        return null;
    }

    /**
     * Lấy ngày ban hành theo thứ tự ưu tiên:
     * 1) vùng đầu gần số hiệu văn bản
     * 2) toàn header
     * 3) toàn văn (fallback cuối)
     */
    private LocalDate extractIssueDate(String headerText, String fullText) {
        String normalizedHeader = normalizeWhitespace(headerText);
        String headerScope = cutAtFirstTitleStop(normalizedHeader);

        // Ưu tiên ngày ban hành ở vùng đầu văn bản (gần số hiệu văn bản).
        Matcher matcher = VIETNAMESE_DATE_PATTERN.matcher(headerScope);
        if (matcher.find()) {
            return toLocalDate(matcher.group(1), matcher.group(2), matcher.group(3));
        }

        matcher = VIETNAMESE_DATE_PATTERN.matcher(normalizedHeader);
        if (matcher.find()) {
            return toLocalDate(matcher.group(1), matcher.group(2), matcher.group(3));
        }

        matcher = VIETNAMESE_DATE_PATTERN.matcher(fullText);
        if (matcher.find()) {
            return toLocalDate(matcher.group(1), matcher.group(2), matcher.group(3));
        }
        return null;
    }

    /**
     * Lấy ngày hiệu lực:
     * - Ưu tiên block "Điều ... Hiệu lực thi hành"
     * - Nếu không có thì tìm cụm "có hiệu lực ... ngày ..." trong toàn văn
     */
    private LocalDate extractEffectiveDate(String fullText) {
        // Độ tin cậy cao nhất: ngày trong block "Điều ... Hiệu lực thi hành".
        Matcher effectiveBlockMatcher = EFFECTIVE_ARTICLE_BLOCK_PATTERN.matcher(fullText);
        while (effectiveBlockMatcher.find()) {
            String effectiveBlock = effectiveBlockMatcher.group(1);
            Matcher dateMatcher = EFFECTIVE_DATE_PATTERN.matcher(effectiveBlock);
            if (dateMatcher.find()) {
                return toLocalDate(dateMatcher.group(1), dateMatcher.group(2), dateMatcher.group(3));
            }

            Matcher genericDateMatcher = VIETNAMESE_DATE_PATTERN.matcher(effectiveBlock);
            if (genericDateMatcher.find()) {
                return toLocalDate(genericDateMatcher.group(1), genericDateMatcher.group(2), genericDateMatcher.group(3));
            }
        }

        // Fallback: câu bất kỳ khớp mẫu "có hiệu lực ... ngày ..." trong toàn văn.
        Matcher fallbackMatcher = EFFECTIVE_DATE_PATTERN.matcher(fullText);
        if (fallbackMatcher.find()) {
            return toLocalDate(fallbackMatcher.group(1), fallbackMatcher.group(2), fallbackMatcher.group(3));
        }
        return null;
    }

    /**
     * Parse ngày Việt Nam (dd, MM, yyyy) sang LocalDate; trả null nếu dữ liệu không hợp lệ.
     */
    private LocalDate toLocalDate(String day, String month, String year) {
        try {
            return LocalDate.of(Integer.parseInt(year), Integer.parseInt(month), Integer.parseInt(day));
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Trả về phần text trước Chương đầu tiên để phục vụ bóc metadata vùng header.
     */
    private String textBeforeFirstChapter(String fullText) {
        int chapterIndex = findFirstChapterIndex(fullText);
        if (chapterIndex < 0) {
            return fullText;
        }
        return fullText.substring(0, chapterIndex).trim();
    }

    /**
     * Trả về phần text bắt đầu từ Chương đầu tiên (nếu có), dùng cho fallback title.
     */
    private String textFromFirstChapter(String fullText) {
        int chapterIndex = findFirstChapterIndex(fullText);
        if (chapterIndex < 0) {
            return "";
        }
        return fullText.substring(chapterIndex).trim();
    }

    /**
     * Dựng cây cấu trúc luật từ danh sách `DocumentElement`.
     * Quy tắc chính:
     * - Chỉ bắt đầu parse khi thấy Chương đầu tiên
     * - Marker phải nằm đầu đoạn mới tạo node
     * - Nội dung thường được gắn vào node hiện hành gần nhất
     * - Nếu văn bản không có chương thì bị trả về mảng rỗng (vd: 293/2025/NĐ-CP)
     */
    private LawByStatusResponse.DocumentInfo buildTree(List<DocumentElement> elements) {
        LawByStatusResponse.DocumentInfo doc = new LawByStatusResponse.DocumentInfo();
        doc.setChapters(new ArrayList<>());

        // Con trỏ node hiện hành để gắn nội dung đúng ngữ cảnh.
        LawByStatusResponse.ChapterInfo currentChapter = null;
        LawByStatusResponse.SectionInfo currentSection = null;
        LawByStatusResponse.ArticleInfo currentArticle = null;
        LawByStatusResponse.ClauseInfo currentClause = null;

        // Theo dõi xem parser có đang nằm trong một khối trích dẫn hay không
        boolean isInsideQuoteBlock = false;

        // orderIndex dùng để giữ thứ tự hiển thị trong preview.
        int chapterOrder = 1;
        int sectionOrder = 1;
        int articleOrder = 1;
        int clauseOrder = 1;
        boolean startedFromChapter = false;

        for (DocumentElement element : elements) {
            if (element == null || element.getType() == null) {
                continue;
            }

            String rawContent = element.getContent() == null ? "" : normalizeWhitespace(element.getContent());
            if (rawContent.isEmpty()) {
                continue;
            }

            // kiểm tra nếu là bảng, nếu có thì gắn vào node hiện tại (nếu có) chứ không xét marker để tạo node mới vì bảng thường là phần nội dung chi tiết.
            if (element.getType() == DocumentElementType.TABLE) {
                // Bảng chỉ có ý nghĩa khi parser đã vào phần nội dung chính.
                // Nếu chưa bắt đầu từ Chương thì coi như bảng nằm trong phần mở đầu (quốc hiệu, số luật, tiêu đề) -> bỏ qua.
                if (!startedFromChapter) {
                    continue;
                }
                // Nếu chưa có article active thì chưa biết gắn bảng vào đâu -> bỏ qua để tránh sai cấu trúc.
                if (currentArticle == null) {
                    continue;
                }
                // Bảng chữ ký cuối văn bản không thuộc nội dung điều luật.
                if (isSignatureTable(rawContent)) {
                    continue;
                }
                appendContentToActiveNode(rawContent, currentArticle, currentClause);
                continue;
            }

            String content = rawContent;
            if (!startedFromChapter) {
                // Cho phép bắt đầu parse từ Chương/Mục/Điều để hỗ trợ văn bản không có Chương.
                int structureStartIndex = findFirstStructureIndex(content);
                if (structureStartIndex < 0) {
                    continue;
                }
                content = content.substring(structureStartIndex).trim();
                if (content.isEmpty()) {
                    continue;
                }
                startedFromChapter = true;
            }

            // 1. Kiểm tra xem dòng hiện tại có mở hoặc đóng block trích dẫn không
            // Dấu ngoặc kép trong văn bản tiếng Việt thường dùng là “ và ”
            // Đôi khi người soạn thảo dùng nhầm " (ngoặc kép thẳng)
            if (content.startsWith("“") || content.startsWith("\"")) {
                isInsideQuoteBlock = true;
            }

            // Nếu đang ở trong block trích dẫn, ta BYPASS toàn bộ các regex tạo node mới
            if (isInsideQuoteBlock) {
                // Xử lý như text thường: append vào node active
                String cleanedContent = sanitizeBodyText(content);
                if (!cleanedContent.isEmpty() && currentArticle != null) {
                    appendContentToActiveNode(cleanedContent, currentArticle, currentClause);
                }

                // Kiểm tra xem dòng này có kết thúc block trích dẫn không
                // Kết thúc thường là: ” hoặc ”; hoặc ”. hoặc "
                if (content.endsWith("”") || content.endsWith("”;") || content.endsWith("”.") || content.endsWith("\"") || content.endsWith("\";") || content.endsWith("\".")) {
                    isInsideQuoteBlock = false;
                }

                continue; // Bỏ qua phần regex bên dưới cho dòng này
            }

            // 2. Nếu KHÔNG nằm trong ngoặc kép, chạy các Regex như bình thường
            Matcher chapterMatcher = CHAPTER_PATTERN.matcher(content);
            Matcher sectionMatcher = SECTION_PATTERN.matcher(content);
            Matcher articleMatcher = ARTICLE_PATTERN.matcher(content);
            Matcher clauseMatcher = CLAUSE_PATTERN.matcher(content);
            Matcher pointMatcher = POINT_PATTERN.matcher(content);

            if (chapterMatcher.matches()) {
                // Chương mới luôn reset ngữ cảnh cấp dưới.
                currentChapter = new LawByStatusResponse.ChapterInfo();
                String romanNumber = chapterMatcher.group(1);
                currentChapter.setChapterNumber(romanToInt(romanNumber.toUpperCase(Locale.ROOT)));
                String title = chapterMatcher.group(2);
                currentChapter.setTitle(title != null ? title.trim() : "");
                currentChapter.setOrderIndex(chapterOrder++);
                currentChapter.setSections(new ArrayList<>());
                doc.getChapters().add(currentChapter);

                // reset ngữ cảnh cấp dưới khi vào chương mới để có thể gán title của chương
                currentSection = null;
                currentArticle = null;
                currentClause = null;
                sectionOrder = 1;
                articleOrder = 1;
                clauseOrder = 1;
            } else if (sectionMatcher.matches()) {
                // Mục có thể xuất hiện khi văn bản không có Chương, tạo Chương ảo để giữ cây hợp lệ.
                if (currentChapter == null) {
                    currentChapter = createDefaultChapter(chapterOrder++);
                    doc.getChapters().add(currentChapter);
                    sectionOrder = 1;
                    articleOrder = 1;
                    clauseOrder = 1;
                }

                currentSection = new LawByStatusResponse.SectionInfo();
                currentSection.setSectionNumber(Integer.parseInt(sectionMatcher.group(1)));
                String title = sectionMatcher.group(2);
                currentSection.setTitle(title != null ? title.trim() : "");
                currentSection.setOrderIndex(sectionOrder++);
                currentSection.setArticles(new ArrayList<>());
                currentChapter.getSections().add(currentSection);

                currentArticle = null;
                currentClause = null;
                articleOrder = 1;
                clauseOrder = 1;
            } else if (articleMatcher.matches()) {
                // Điều có thể là cấp cao nhất (văn bản dạng: Điều, Khoản, Điểm).
                // Khi đó tạo Chương ảo trước khi tạo Mục ảo.
                if (currentChapter == null) {
                    currentChapter = createDefaultChapter(chapterOrder++);
                    doc.getChapters().add(currentChapter);
                    sectionOrder = 1;
                    articleOrder = 1;
                    clauseOrder = 1;
                }
                // Nhiều văn bản bỏ qua cấp "Mục": tạo section ảo để giữ cây nhất quán.
                if (currentSection == null) {
                    currentSection = createDefaultSection(sectionOrder++);
                    currentSection.setTitle(null);
                    currentSection.setOrderIndex(sectionOrder - 1);
                    currentSection.setSectionNumber(null);
                    currentChapter.getSections().add(currentSection);
                }

                currentArticle = new LawByStatusResponse.ArticleInfo();
                currentArticle.setArticleNumber(Integer.parseInt(articleMatcher.group(1)));
                String title = articleMatcher.group(2);
                currentArticle.setTitle(title != null ? title.trim() : "");
                currentArticle.setOrderIndex(articleOrder++);
                currentArticle.setContent("");
                currentArticle.setClauses(new ArrayList<>());
                currentSection.getArticles().add(currentArticle);

                currentClause = null;
                clauseOrder = 1;
            } else if (clauseMatcher.matches()) {
                // Khoản không được đứng độc lập khi chưa có Điều.
                if (currentArticle == null) {
                    continue;
                }

                currentClause = new LawByStatusResponse.ClauseInfo();
                currentClause.setClauseNumber(clauseMatcher.group(1));
                String clauseContent = clauseMatcher.group(2) == null ? "" : sanitizeBodyText(clauseMatcher.group(2));
                currentClause.setContent(clauseContent);
                currentClause.setOrderIndex(clauseOrder++);
                currentArticle.getClauses().add(currentClause);
            } else if (pointMatcher.matches()) {
                // Điểm phải thuộc article hiện tại; nếu thiếu article thì bỏ để tránh tạo node rác.
                if (currentArticle == null) {
                    continue;
                }

                // lấy chữ cái điểm
                String letter = pointMatcher.group(1).toLowerCase(Locale.ROOT);
                // lấy nội dung điểm, nếu có, và làm sạch text; nếu không có nội dung thì gán chuỗi rỗng để tránh null.
                String pointContent = pointMatcher.group(2) == null ? "" : sanitizeBodyText(pointMatcher.group(2));

                // tạo node điểm (với db hệ thống sẽ là clause + chữ cái điểm)
                LawByStatusResponse.ClauseInfo pointClause = new LawByStatusResponse.ClauseInfo();
                String baseClauseNumber = "0";

                // kiểm tra clauseNumber của clause hiện tại để gán số thứ tự cho điểm; nếu không có thì gán "0" làm base để tránh null.
                if (currentClause != null && currentClause.getClauseNumber() != null) {
                    baseClauseNumber = currentClause.getClauseNumber();
                    int dotIndex = baseClauseNumber.indexOf('.');
                    // kiểm tra clause trước đó có phải là điểm không (1.a/1.b) để lấy đúng phần số làm base cho điểm hiện tại;
                    // nếu không có dấu chấm thì coi như clause đó không phải là điểm và dùng nguyên clauseNumber làm base.
                    // tránh bị lỗi 1.a.b/1.a.b.c
                    if (dotIndex > 0) {
                        baseClauseNumber = baseClauseNumber.substring(0, dotIndex);
                    }
                }
                pointClause.setClauseNumber(baseClauseNumber + "." + letter);
                pointClause.setContent(pointContent);
                pointClause.setOrderIndex(clauseOrder++);
                currentArticle.getClauses().add(pointClause);
                currentClause = pointClause;
            } else {
                // Nhánh text thường: ưu tiên bổ sung tiêu đề nếu node đang thiếu title,
                // ngược lại append vào nội dung của clause/article đang active.
                String cleanedContent = sanitizeBodyText(content);
                if (cleanedContent.isEmpty()) {
                    continue;
                }

                // kiểm tra content nằm sau chapter/section/article/clause marker nhưng vẫn có thể là title của node đó nếu node đang thiếu title.
                if (currentChapter != null && currentSection == null && currentChapter.getTitle().isEmpty()) {
                    currentChapter.setTitle(cleanedContent);
                } else if (currentSection != null && currentArticle == null && currentSection.getTitle().isEmpty()) {
                    currentSection.setTitle(cleanedContent);
                } else if (currentArticle != null && currentArticle.getTitle().isEmpty() && currentClause == null) {
                    currentArticle.setTitle(cleanedContent);
                } else {
                    if (currentArticle == null) {
                        continue;
                    }
                    appendContentToActiveNode(cleanedContent, currentArticle, currentClause);
                }
            }
        }

        return doc;
    }

    /**
     * Nối thêm nội dung vào node đang active.
     * - Nếu có clause active thì ưu tiên gắn vào clause
     * - Nếu không thì gắn vào article
     */
    private void appendContentToActiveNode(String extraContent, LawByStatusResponse.ArticleInfo article, LawByStatusResponse.ClauseInfo clause) {
        if (clause != null) {
            // Nối bằng <br/> để giữ ranh giới đoạn khi preview HTML.
            String oldContent = clause.getContent() == null ? "" : clause.getContent() + "<br/>";
            clause.setContent(oldContent + extraContent);
        } else if (article != null) {
            String oldContent = article.getContent() == null ? "" : article.getContent() + "<br/>";
            article.setContent(oldContent + extraContent);
        }
    }


    /**
     * Tìm vị trí xuất hiện Chương đầu tiên trong một đoạn text.
     */
    private int findFirstChapterIndex(String text) {
        Matcher matcher = FIRST_CHAPTER_INLINE_PATTERN.matcher(text == null ? "" : text);
        return matcher.find() ? matcher.start() : -1;
    }

    /**
     * Tìm vị trí xuất hiện marker cấu trúc đầu tiên (Chương/Mục/Điều).
     * Dùng cho tài liệu không có Chương để vẫn bắt đầu dựng cây đúng chỗ.
     */
    private int findFirstStructureIndex(String text) {
        Matcher matcher = FIRST_STRUCTURE_INLINE_PATTERN.matcher(text == null ? "" : text);
        return matcher.find() ? matcher.start() : -1;
    }

    /**
     * Chuẩn hóa khoảng trắng để giảm sai lệch do format Word/PDF chuyển đổi.
     */
    private String normalizeWhitespace(String text) {
        if (text == null) {
            return "";
        }
        return text.replace('\u00A0', ' ').replaceAll("\\s+", " ").trim();
    }

    /**
     * Cắt chuỗi tại mốc bắt đầu phần preamble pháp lý (Căn cứ/Theo đề nghị/Chương/Điều).
     * Dùng để giới hạn vùng metadata, tránh bắt nhầm nội dung viện dẫn.
     */
    private String cutAtFirstTitleStop(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }
        Matcher stopMatcher = TITLE_STOP_PATTERN.matcher(text);
        if (stopMatcher.find()) {
            return text.substring(0, stopMatcher.start()).trim();
        }
        return text.trim();
    }

    /**
     * Làm sạch text nội dung điều khoản:
     * - Chuẩn hóa khoảng trắng
     * - Loại hậu tố "/." ở cuối văn bản
     * - Bỏ các dòng chữ ký không thuộc nội dung pháp lý
     */
    private String sanitizeBodyText(String text) {
        String normalized = normalizeWhitespace(text);
        if (normalized.isEmpty()) {
            return "";
        }

        String cleaned = TERMINAL_END_MARKER_PATTERN.matcher(normalized).replaceAll(".").trim();
        if (isSignatureLine(cleaned)) {
            return "";
        }
        return cleaned;
    }

    /**
     * Nhận diện bảng chữ ký cuối văn bản để loại khỏi nội dung điều khoản.
     */
    private boolean isSignatureTable(String content) {
        String upper = content == null ? "" : content.toUpperCase(Locale.ROOT);
        if (!upper.contains("<TABLE")) {
            return false;
        }
        return upper.contains("CHỦ TỊCH")
                || upper.contains("PHÓ CHỦ TỊCH")
                || upper.contains("TM.")
                || upper.contains("KT.");
    }

    /**
     * Nhận diện dòng chữ ký/chỉ đạo hành chính không thuộc nội dung pháp lý chính.
     */
    private boolean isSignatureLine(String text) {
        String upper = text == null ? "" : text.toUpperCase(Locale.ROOT);
        if (upper.isEmpty()) {
            return false;
        }
        return upper.startsWith("CHỦ TỊCH")
                || upper.startsWith("PHÓ CHỦ TỊCH")
                || upper.startsWith("TM.")
                || upper.startsWith("KT.");
    }

    /**
     * Suy luận loại văn bản từ mã văn bản hoặc title.
     * Nếu không đủ chắc chắn thì mặc định LAW.
     */
    private DocumentType inferDocumentType(String documentCode, String title) {
        String normalizedCode = documentCode == null ? "" : documentCode.toUpperCase(Locale.ROOT);
        String normalizedTitle = title == null ? "" : title.toUpperCase(Locale.ROOT);

        if (normalizedCode.contains("/NĐ-") || normalizedTitle.startsWith("NGHỊ ĐỊNH")) {
            return DocumentType.DECREE;
        }
        if (normalizedCode.contains("/TT-") || normalizedTitle.startsWith("THÔNG TƯ")) {
            return DocumentType.CIRCULAR;
        }
        return DocumentType.LAW;
    }

    /**
     * Đổi số La Mã sang số nguyên để lưu chapterNumber.
     */
    private int romanToInt(String s) {
        int sum = 0;
        int preValue = 0;
        for (int i = s.length() - 1; i >= 0; i--) {
            int curValue = getRomanValue(s.charAt(i));
            if (curValue < preValue) {
                sum -= curValue;
            } else {
                sum += curValue;
            }
            preValue = curValue;
        }
        return sum;
    }

    /**
     * Giá trị từng ký tự La Mã.
     */
    private int getRomanValue(char c) {
        return switch (c) {
            case 'I' -> 1;
            case 'V' -> 5;
            case 'X' -> 10;
            case 'L' -> 50;
            case 'C' -> 100;
            case 'D' -> 500;
            case 'M' -> 1000;
            default -> 0;
        };
    }

    /**
     * Tạo chapter trung tính (fallback) khi cần auto-heal cấu trúc.
     */
    private LawByStatusResponse.ChapterInfo createDefaultChapter(int chapterOrder) {
        LawByStatusResponse.ChapterInfo chapter = new LawByStatusResponse.ChapterInfo();
        // Chương ảo: không ép số chương và không ép tiêu đề.
        chapter.setChapterNumber(null);
        chapter.setTitle(null);
        chapter.setOrderIndex(chapterOrder);
        chapter.setSections(new ArrayList<>());
        return chapter;
    }

    /**
     * Tạo section trung tính cho trường hợp chương có điều trực tiếp, không có mục.
     */
    private LawByStatusResponse.SectionInfo createDefaultSection(int sectionOrder) {
        LawByStatusResponse.SectionInfo section = new LawByStatusResponse.SectionInfo();
        // Section trung tính khi chương có Điều trực tiếp, không đi qua Mục.
        section.setSectionNumber(sectionOrder);
        section.setTitle(null);
        section.setOrderIndex(sectionOrder);
        section.setArticles(new ArrayList<>());
        return section;
    }

    private record DocumentMetadata(
            String documentCode,
            String title,
            String issuingBody,
            LocalDate issueDate,
            LocalDate effectiveDate) {
    }
}
