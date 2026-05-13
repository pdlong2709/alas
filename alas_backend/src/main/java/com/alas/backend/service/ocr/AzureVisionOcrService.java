package com.alas.backend.service.ocr;

import com.azure.ai.vision.imageanalysis.ImageAnalysisClient;
import com.azure.ai.vision.imageanalysis.ImageAnalysisClientBuilder;
import com.azure.ai.vision.imageanalysis.models.DetectedTextBlock;
import com.azure.ai.vision.imageanalysis.models.DetectedTextLine;
import com.azure.ai.vision.imageanalysis.models.ImageAnalysisResult;
import com.azure.ai.vision.imageanalysis.models.VisualFeatures;
import com.azure.core.credential.AzureKeyCredential;
import com.azure.core.util.BinaryData;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AzureVisionOcrService {

    private final ImageAnalysisClient client;
    // Giới hạn tối thiểu giữa 2 request OCR toàn hệ thống (mặc định 3200ms ~ 18-19 req/phút).
    private final long minIntervalMs;
    // Lưu thời điểm request Azure gần nhất để áp dụng throttle toàn cục.
    private long lastRequestAtMs = 0L;

    public AzureVisionOcrService(
            @Value("${azure.vision.key}") String key,
            @Value("${azure.vision.endpoint}") String endpoint,
            @Value("${document-parser.ocr.azure.min-interval-ms:3200}") long minIntervalMs) {
        // Khởi tạo Azure Vision client với endpoint + API key.
        this.client = new ImageAnalysisClientBuilder()
                .endpoint(endpoint)
                .credential(new AzureKeyCredential(key))
                .buildClient();
        this.minIntervalMs = Math.max(0L, minIntervalMs);
    }

    /**
     * OCR một ảnh và trả về text theo từng dòng như Azure trả về.
     * Dùng synchronized để đảm bảo toàn hệ thống chỉ có 1 request OCR Azure tại một thời điểm.
     */
    public synchronized String extractTextFromImage(byte[] imageBytes) {
        // Ảnh rỗng thì không gọi OCR.
        if (imageBytes == null || imageBytes.length == 0) {
            return "";
        }

        waitForGlobalRateLimit();

        // Gọi Azure OCR với tính năng READ.
        ImageAnalysisResult result = client.analyze(
                BinaryData.fromBytes(imageBytes),
                List.of(VisualFeatures.READ),
                null);
        lastRequestAtMs = System.currentTimeMillis();

        // Nếu không có dữ liệu đọc được thì trả về rỗng.
        if (result.getRead() == null || result.getRead().getBlocks() == null || result.getRead().getBlocks().isEmpty()) {
            return "";
        }

        StringBuilder text = new StringBuilder();

        // Duyệt block -> line và xuống dòng theo từng line.
        for (DetectedTextBlock block : result.getRead().getBlocks()) {
            if (block.getLines() == null || block.getLines().isEmpty()) {
                continue;
            }

            for (DetectedTextLine line : block.getLines()) {
                String lineText = line.getText() == null ? "" : line.getText().trim();
                if (!lineText.isBlank()) {
                    text.append(lineText).append("\n");
                }
            }
        }

        return text.toString();
    }

    /** Chờ đến khi đủ khoảng cách thời gian giữa 2 request Azure liên tiếp. */
    private void waitForGlobalRateLimit() {
        if (minIntervalMs <= 0L || lastRequestAtMs <= 0L) {
            return;
        }

        long elapsed = System.currentTimeMillis() - lastRequestAtMs;
        if (elapsed >= minIntervalMs) {
            return;
        }

        long waitMs = minIntervalMs - elapsed;
        try {
            Thread.sleep(waitMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
