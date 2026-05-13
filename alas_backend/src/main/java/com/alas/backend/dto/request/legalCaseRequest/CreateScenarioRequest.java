package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.common.enums.ScenarioStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateScenarioRequest {
    private String answer;//kết luận
    private LegalCategory legalCategory; // Danh mục
    private String legalAnalysis;//Phân tích pháp lý
    private String legalQuestion;//Câu hỏi pháp lý
    private String situationDescription;//Mô tả tình huống
    private String summary;//Tóm tắt
    private String title;//Tiêu đề
    private long userId;
}
