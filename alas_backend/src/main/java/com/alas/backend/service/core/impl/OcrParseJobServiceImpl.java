package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.OcrJobStatus;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobCreatedResponse;
import com.alas.backend.dto.response.lawResponse.OcrParseJobStatusResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.OcrParseJobMapper;
import com.alas.backend.model.OcrParseJob;
import com.alas.backend.model.User;
import com.alas.backend.repository.OcrParseJobRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.DocumentParserService;
import com.alas.backend.service.core.OcrParseJobService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.concurrent.CancellationException;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OcrParseJobServiceImpl implements OcrParseJobService {

    private final OcrParseJobRepository ocrParseJobRepository;
    private final UserRepository userRepository;
    private final DocumentParserService documentParserService;
    private final ObjectMapper objectMapper;

    // Xử lý tuần tự 1 job/lần để đơn giản vận hành và tránh burst request OCR.
    private final ExecutorService ocrExecutor = Executors.newFixedThreadPool(1);

    /**
     * Tạo mới job OCR chạy nền và trả về id để FE polling trạng thái.
     */
    @Override
    public OcrParseJobCreatedResponse createJob(MultipartFile file, Long userId) {
        // Không cho phép tạo job với file rỗng.
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        // Xác thực người tạo job để gắn quyền truy cập theo user.
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        // Khởi tạo bản ghi job ban đầu.
        OcrParseJob job = new OcrParseJob();
        job.setUser(user);
        job.setStatus(OcrJobStatus.PENDING);
        job.setProgress(0);
        job.setProcessedPages(0);
        job.setTotalPages(0);
        job.setFileName(file.getOriginalFilename());

        OcrParseJob savedJob = ocrParseJobRepository.save(job);

        byte[] fileBytes;
        try {
            // Đọc trước dữ liệu file để thread nền có thể xử lý độc lập request hiện tại.
            // Tránh vấn đề stream bị đóng khi request kết thúc, đảm bảo dữ liệu sẵn sàng cho thread nền.
            fileBytes = file.getBytes();
        } catch (IOException e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR);
        }

        // Chạy nền ngay sau khi tạo job thành công, không block request của client.
        CompletableFuture.runAsync(() -> processJob(savedJob.getId(), fileBytes, file.getOriginalFilename()), ocrExecutor);

        // Trả thông tin tối thiểu cho FE: jobId + trạng thái khởi tạo.
        return OcrParseJobMapper.toCreatedResponse(savedJob);
    }

    /**
     * Lấy trạng thái job theo id + user để đảm bảo đúng quyền truy cập.
     */
    @Override
    public OcrParseJobStatusResponse getJobStatus(Long id, Long userId) {
        OcrParseJob job = ocrParseJobRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));

        return OcrParseJobMapper.toStatusResponse(job);
    }

    /**
     * Lấy kết quả parse khi job đã DONE.
     */
    @Override
    public LawByStatusResponse.DocumentInfo getJobResult(Long id, Long userId) {
        OcrParseJob job = ocrParseJobRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));

        if (job.getStatus() == OcrJobStatus.CANCELLED) {
            throw new BusinessException(ErrorCode.OCR_JOB_CANCELLED);
        }
        if (job.getStatus() != OcrJobStatus.DONE) {
            throw new BusinessException(ErrorCode.OCR_JOB_NOT_DONE);
        }

        // DONE nhưng không có dữ liệu là trạng thái bất thường.
        if (job.getResultJson() == null || job.getResultJson().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        try {
            // Chuyển JSON kết quả về DTO cây luật để trả cho client.
            return objectMapper.readValue(job.getResultJson(), LawByStatusResponse.DocumentInfo.class);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR);
        }
    }

    /**
     * Hàm chạy nền thực hiện OCR + parse-tree.
     *
     * Luồng xử lý chi tiết:
     * 1) Đổi trạng thái RUNNING, set startedAt
     * 2) Bọc byte[] thành MultipartFile in-memory để tái sử dụng parser hiện có
     * 3) Gọi parseToTree() để OCR/parse cấu trúc tài liệu
     * 4) Lưu JSON kết quả và đánh dấu DONE
     * 5) Nếu lỗi: đánh dấu FAILED + lưu errorMessage
     * 6) Cuối cùng luôn set finishedAt và lưu lại DB
     */
    @Override
    public void cancelJob(Long id, Long userId) {
        OcrParseJob job = ocrParseJobRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));

        if (job.getStatus() == OcrJobStatus.CANCELLED) {
            return;
        }
        if (job.getStatus() == OcrJobStatus.DONE || job.getStatus() == OcrJobStatus.FAILED) {
            throw new BusinessException(ErrorCode.OCR_JOB_CANCEL_NOT_ALLOWED);
        }

        job.setStatus(OcrJobStatus.CANCELLED);
        job.setErrorMessage("Tiến trình đã được hủy bởi người dùng");
        job.setFinishedAt(LocalDateTime.now());
        ocrParseJobRepository.save(job);
    }

    private void processJob(Long id, byte[] fileBytes, String fileName) {
        OcrParseJob job = ocrParseJobRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));

        try {
            if (job.getStatus() == OcrJobStatus.CANCELLED) {
                return;
            }

            // Bắt đầu xử lý job.
            job.setStatus(OcrJobStatus.RUNNING);
            job.setStartedAt(LocalDateTime.now());
            job.setProgress(0);
            job.setProcessedPages(0);
            ocrParseJobRepository.save(job);

            // Dùng MultipartFile in-memory để tận dụng trực tiếp DocumentParserService hiện tại.
            MultipartFile multipartFile = new InMemoryMultipartFile(fileName, fileBytes);
            LawByStatusResponse.DocumentInfo result = documentParserService.parseToTree(
                    multipartFile,
                    (processedPages, totalPages) -> updateProgress(id, processedPages, totalPages)
            );

            OcrParseJob finishedJob = ocrParseJobRepository.findById(id)
                    .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));
            if (finishedJob.getStatus() == OcrJobStatus.CANCELLED) {
                return;
            }

            finishedJob.setResultJson(objectMapper.writeValueAsString(result));
            finishedJob.setProgress(100);
            finishedJob.setStatus(OcrJobStatus.DONE);
            finishedJob.setFinishedAt(LocalDateTime.now());
            ocrParseJobRepository.save(finishedJob);
        } catch (CancellationException ex) {
            log.info("OCR job {} cancelled during processing", id);
            OcrParseJob cancelledJob = ocrParseJobRepository.findById(id)
                    .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));
            if (cancelledJob.getStatus() != OcrJobStatus.CANCELLED) {
                cancelledJob.setStatus(OcrJobStatus.CANCELLED);
                cancelledJob.setFinishedAt(LocalDateTime.now());
                ocrParseJobRepository.save(cancelledJob);
            }
        } catch (Exception ex) {
            log.error("OCR job {} failed: {}", id, ex.getMessage());
            OcrParseJob failedJob = ocrParseJobRepository.findById(id)
                    .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));
            if (failedJob.getStatus() == OcrJobStatus.CANCELLED) {
                return;
            }
            failedJob.setStatus(OcrJobStatus.FAILED);
            failedJob.setErrorMessage(ex.getMessage());
            failedJob.setProgress(100);
            failedJob.setFinishedAt(LocalDateTime.now());
            ocrParseJobRepository.save(failedJob);
        }
    }

    /**
     * Cập nhật tiến độ theo trang, giữ ngưỡng tối đa 99% cho đến khi job DONE.
     */
    private void updateProgress(Long id, int processedPages, int totalPages) {
        OcrParseJob job = ocrParseJobRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.OCR_JOB_NOT_FOUND));

        if (job.getStatus() == OcrJobStatus.CANCELLED) {
            throw new CancellationException("OCR job was cancelled");
        }

        int safeTotal = Math.max(1, totalPages);
        int safeProcessed = Math.max(0, Math.min(processedPages, safeTotal));
        int computedProgress = Math.min(99, (int) Math.floor((safeProcessed * 100.0d) / safeTotal));

        job.setTotalPages(safeTotal);
        job.setProcessedPages(safeProcessed);
        job.setProgress(computedProgress);
        ocrParseJobRepository.save(job);
    }

    /**
     * Đóng executor khi ứng dụng shutdown để giải phóng tài nguyên thread.
     */
    @PreDestroy
    void shutdownExecutor() {
        ocrExecutor.shutdown();
    }

    /**
     * MultipartFile chạy trong bộ nhớ (không ghi file tạm ra ổ đĩa).
     *
     * Mục đích:
     * - Bọc dữ liệu byte[] để tương thích với các hàm parse đang nhận MultipartFile.
     * - Tránh phải đổi chữ ký hàm của service parse hiện tại.
     */
    private static class InMemoryMultipartFile implements MultipartFile {
        private final String originalFilename;
        private final byte[] content;

        private InMemoryMultipartFile(String originalFilename, byte[] content) {
            // Nếu tên file null thì dùng tên mặc định để tránh null-check ở tầng dưới.
            this.originalFilename = originalFilename == null ? "ocr-upload.pdf" : originalFilename;
            this.content = content == null ? new byte[0] : content;
        }

        /** Trả tên field multipart (mặc định là "file"). */
        @Override
        public String getName() {
            return "file";
        }

        /** Trả tên file gốc để phục vụ logging/trace nếu cần. */
        @Override
        public String getOriginalFilename() {
            return originalFilename;
        }

        /** Với luồng này đang ưu tiên PDF scan nên trả về content-type PDF. */
        @Override
        public String getContentType() {
            return MediaType.APPLICATION_PDF_VALUE;
        }

        /** Kiểm tra dữ liệu có rỗng hay không. */
        @Override
        public boolean isEmpty() {
            return content.length == 0;
        }

        /** Kích thước dữ liệu theo byte. */
        @Override
        public long getSize() {
            return content.length;
        }

        /** Trả mảng byte gốc của file. */
        @Override
        public byte[] getBytes() {
            return content;
        }

        /** Mở stream đọc dữ liệu từ mảng byte trong bộ nhớ. */
        @Override
        public InputStream getInputStream() {
            return new ByteArrayInputStream(content);
        }

        /**
         * Không hỗ trợ ghi ra file đích trong implementation in-memory.
         * Nếu cần có thể cài đặt thêm sau.
         */
        @Override
        public void transferTo(java.io.File dest) throws IOException {
            throw new UnsupportedOperationException("transferTo is not supported for in-memory file");
        }
    }
}
