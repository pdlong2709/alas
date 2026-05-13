package com.alas.backend.common.enums;

import lombok.Getter;

@Getter
public enum MessageCode {

    LOGIN_SUCCESS("Đăng nhập thành công"),
    GOOGLE_LOGIN_SUCCESS("Đăng nhập bằng Google thành công"),
    REGISTER_EMAIL_SENT("Email xác thực đã được gửi"),
    VERIFY_OTP_SUCCESS("Xác thực OTP thành công"),
    FORGOT_PASSWORD_EMAIL_SENT("Email khôi phục mật khẩu đã được gửi"),
    VERIFY_OTP_FORGOT_SUCCESS("Xác thực OTP thành công"),
    RESET_PASSWORD_SUCCESS("Đặt lại mật khẩu thành công"),
    CHANGE_PASSWORD_SUCCESS("Đổi mật khẩu thành công"),

    GET_LAW_BY_STATUS_SUCCESS("Lấy dữ liệu luật thành công"),
    PARSE_LEGAL_DOCUMENT_TREE_SUCCESS("Phân tích file luật thành cây dữ liệu thành công"),
    GET_PRIVACY_POLICY_SUCCESS("Lấy chính sách bảo mật thành công"),
    GET_TERMS_OF_SERVICE_SUCCESS("Lấy điều khoản sử dụng thành công"),
    FILTER_PRIVACY_POLICY_SUCCESS("Lọc chính sách bảo mật thành công"),
    FILTER_TERMS_OF_SERVICE_SUCCESS("Lọc điều khoản sử dụng thành công"),
    GET_ALL_LEGAL_VALID_SUCCESS("Lấy tất cả các luật còn hiệu lực thành công"),
    VALID_DOCUMENT_SUCCESS("Cập nhật hiệu lực của tài liệu thành công"),
    GET_ALL_LEGAL_DOCUMENT_SUCCESS("Lấy tất cả các luật thành công"),
    GET_ALL_PRECEDENT_SUCCESS("Lấy tất cả án lệ thành công"),
    GET_ALL_LEGAL_SCENARIO_SUCCESS("Lấy tất cả tình huống pháp ly thành công"),

    GET_ALL_RELATIONSHIPS_SUCCESS("Lấy được mối quan hệ của tài liệu này thành công"),
    CREATE_RELATIONSHIP_SUCCESS("Tạo mối quan hệ của tài liệu này thành công"),
    UPDATE_RELATIONSHIP_SUCCESS("Cập nhật mối quan hệ của tài liệu này thành công"),
    DELETE_RELATIONSHIP_SUCCESS("Xóa mối quan hệ của tài liệu này thành công"),
    GET_SUB_RELATIONSHIP_SUCCESS("Lấy danh sách quan hệ thành phần thành công"),
    CREATE_SUB_RELATIONSHIP_SUCCESS("Tạo quan hệ thành phần thành công"),
    UPDATE_SUB_RELATIONSHIP_SUCCESS("Chỉnh sửa quan hệ thành phần thành công"),
    DELETE_SUB_RELATIONSHIP_SUCCESS("Xóa quan hệ thành phần thành công"),
    GET_UNIT_RELATIONSHIPS_SUCCESS("Lấy quan hệ thành phần trong 1 văn bản thành công"),

    GET_ALL_SCENARIOS_BY_USER_SUCCESS("Lấy được tất cả các tình huống của expert thành công"),
    GET_ALL_LEGAL_CATEGORY_SUCCESS("Lấy tất cả loại luật thành công"),
    GET_ALL_SCENARIO_REFERENCE_SUCCESS("Lấy tất cả các tham chiếu luật của tình huống thành công"),
    EDIT_LIST_REFERENCE_SUCCESS("Chỉnh sửa danh sách tham chiếu thành công"),
    EDIT_ITEM_REFERENCE_SUCCESS("Chỉnh sửa tham chiếu thành công"),
    FILTER_SCENARIO_SUCCESS("Tìm kiếm tình huống pháp lý thành công"),
    GET_DETAIL_SCENARIO_SUCCESS("Lấy thông tin chi tiết của tình huống pháp lý thành công"),
    CREATE_SCENARIO_SUCCESS("Tạo kịch bản pháp lý thành công"),
    EDIT_SCENARIO_SUCCESS("Chỉnh sửa kịch bản pháp lý thành công"),
    SUBMIT_SCENARIO_SUCCESS("Đóng góp kịch bản pháp lý thành công. Vui lòng đợi admin duyệt!"),
    FILTER_LEGAL_DOCUMENT_SUCCESS("Tìm kiếm luật thành công"),

    DELETE_SCENARIO_SUCCESS("Xóa bỏ kịch bản pháp lý thành công"),
    COUNT_SCENARIO_SUCCESS("Thống kê kịch bản pháp lý thành công"),

    CREATE_SCENARIO_LEGAL_REFERENCE_SUCCESS("Tạo tham chiếu cho tình huống thành công"),
    GET_ALL_CHAPTERS_BY_DOCUMENT_SUCCESS("Lấy tất cả các chương của luật thành công"),
    EDIT_LEGAL_CHAPTER_SUCCESS("Lấy thông tin chương để chỉnh sửa thành công"),
    GET_ALL_SECTIONS_BY_CHAPTER_SUCCESS("Lấy tất cả các mục của chương thành công"),
    EDIT_LEGAL_SECTION_SUCCESS("Lấy thông tin mục để chỉnh sửa thành công"),
    GET_ALL_ARTICLES_BY_SECTION_SUCCESS("Lấy tất cả các điều của mục thành công"),
    EDIT_LEGAL_ARTICLE_SUCCESS("Lấy thông tin điều để chỉnh sửa thành công"),
    GET_ALL_CLAUSES_BY_ARTICLE_SUCCESS("Lấy tất cả các khoản của điều thành công"),
    EDIT_LEGAL_CLAUSE_SUCCESS("Lấy thông tin khoản để chỉnh sửa thành công"),
    EDIT_LIST_CLAUSE_BY_ARTICLE_SUCCESS("Chỉnh sửa danh sách khoản của điều thành công"),
    GET_ALL_ARTICLES_BY_DOCUMENT_SUCCESS("Lấy tất cả các điều của luật thành công"),
    EDIT_LIST_ARTICLE_BY_SECTION_SUCCESS("Chỉnh sửa danh sách điều theo mục thành công"),
    EDIT_LIST_ARTICLE_BY_CHAPTER_SUCCESS("Chỉnh sửa danh sách điều theo chương thành công"),
    EDIT_LIST_ARTICLE_BY_DOCUMENT_SUCCESS("Chỉnh sửa danh sách điều theo tài liệu thành công"),
    EDIT_LIST_SECTION_BY_CHAPTER_SUCCESS("Chỉnh sửa danh sách mục theo chương thành công"),
    EDIT_LIST_CHAPTER_BY_DOCUMENT_SUCCESS("Chỉnh sửa danh sách chương theo tài liệu thành công"),
    EDIT_LEGAL_DOCUMENT_SUCCESS("Chỉnh sửa văn bản luật thành công"),

    ASSIGN_SCENARIO_TO_AI_SUCCESS("Cảm ơn bạn vì đã đóng góp dữ liệu cho AI của chúng tôi"),
    UNASSIGN_SCENARIO_TO_AI_SUCCESS("Bỏ đóng góp kịch bản cho AI thành công"),

    GET_DETAIL_PRECEDENT_SUCCESS("Lấy thông tin chi tiết của án lệ thành công"),
    FILTER_PRECEDENT_SUCCESS("Lọc án lệ thành công"),

    GET_ALL_NOTIFICATIONS_BY_USER_SUCCESS("Lấy tất cả thông báo của người dùng thành công"),
    GET_TOP_5_NEWEST_NOTIFICATION_BY_USER_SUCCESS("Lấy 5 thông báo mới nhất của người dùng thành công"),
    COUNT_NOTIFICATION_SUCCESS("Thống kê số lượng thông báo của người dùng thành công"),
    GET_DETAIL_NOTIFICATION_SUCCESS("Lấy thông tin chi tiết của thông báo thành công"),
    FILTER_NOTIFICATION_SUCCESS("Lọc thông báo thành công"),
    MARK_AS_READ_NOTIFICATION("Đánh dấu đã đọc thông báo thành công"),
    MARK_ALL_AS_READ_NOTIFICATION("Đánh dấu đã đọc tất cả thông báo thành công"),

    GET_REVIEW_SUCCESS("Lấy các đánh giá AI của expert thành công"),
    GET_DETAIL_REVIEW_SUCCESS("Lấy thông tin chi tiết của đánh giá AI thành công"),
    CREATE_REVIEW_SUCCESS("Tạo đánh giá AI thành công"),
    SEND_TO_EXPERT_SUCCESS("Gửi câu trả lời của AI cho chuyên gia đánh giá thành công"),
    GET_REVIEW_STATISTIC_SUCCESS("Lấy số liệu thống kê đánh giá AI thành công"),
    FILTER_REVIEW_SUCCESS("Lọc đánh giá AI thành công"),
    UPDATE_REVIEW_SUCCESS("Chỉnh sửa câu trả lời của AI thành công"),
    GET_RANDOM_EXPERT_SUCCESS("Lấy ngẫu nhiên chuyên gia để đánh giá câu trả lời của AI thành công"),
    GET_ALL_USERS_BY_ROLE_AND_STATUS_SUCCESS("Lấy tất cả người dùng theo vai trò và trạng thái thành công"),
    GET_TIME_PROCESSING_STATISTIC_SUCCESS("Lấy số liệu thống kê thời gian xử lý câu trả lời của AI thành công"),

    BAN_USER_SUCCESS("Cấm người dùng thành công"),
    UNBAN_USER_SUCCESS("Bỏ cấm người dùng thành công"),

    REJECT_SCENARIO_SUCCESS("Từ chối kịch bản thành công"),
    APPROVE_SCENARIO_SUCCESS("Duyệt kịch bản thành công"),
    HANDLE_REQUEST_DELETE_SCENARIO_SUCCESS("Xử lý yêu cầu xóa kịch bản thành công"),
    HANDLE_REQUEST_UNASSIGN_SCENARIO_SUCCESS("Xử lý yêu cầu bỏ gán AI thành công"),
    REQUEST_DELETE_SCENARIO_APPROVED("Yêu cầu xóa kịch bản đã được duyệt"),
    REQUEST_DELETE_SCENARIO_REJECTED("Yêu cầu xóa kịch bản bị từ chối"),
    REQUEST_UNASSIGN_SCENARIO_APPROVED("Yêu cầu bỏ gán AI đã được duyệt"),
    REQUEST_UNASSIGN_SCENARIO_REJECTED("Yêu cầu bỏ gán AI bị từ chối"),

    CREATE_PRECEDENT_SUCCESS("Tạo án lệ thành công"),
    EDIT_PRECEDENT_SUCCESS("Chỉnh sửa án lệ thành công"),
    DELETE_PRECEDENT_SUCCESS("Xóa bỏ án lệ thành công"),
    PUBLISH_PRECEDENT_SUCCESS("Xuất bản án lệ thành công"),
    UNPUBLISH_PRECEDENT_SUCCESS("Hủy xuất bản án lệ thành công"),
    GET_PRECEDENT_STATISTICS_SUCCESS("Lấy số liệu thống kê án lệ thành công"),

    CREATE_PRIVACY_POLICY_SUCCESS("Tạo chính sách bảo mật thành công"),
    EDIT_PRIVACY_POLICY_SUCCESS("Chỉnh sửa chính sách bảo mật thành công"),
    DELETE_PRIVACY_POLICY_SUCCESS("Xóa chính sách bảo mật thành công"),
    PUBLISH_PRIVACY_POLICY_SUCCESS("Xuất bản chính sách bảo mật thành công"),
    GET_PRIVACY_POLICY_STATISTIC_SUCCESS("Lấy thống kê chính sách bảo mật thành công"),
    GET_PRIVACY_POLICY_DETAIL_SUCCESS("Lấy thông tin chi tiết của chính sách bảo mật thành công"),

    CREATE_TERM_OF_SERVICE_SUCCESS("Tạo điều khoản dịch vụ thành công"),
    EDIT_TERM_OF_SERVICE_SUCCESS("Chỉnh sửa điều khoản dịch vụ thành công"),
    DELETE_TERM_OF_SERVICE_SUCCESS("Xóa điều khoản dịch vụ thành công"),
    PUBLISH_TERM_OF_SERVICE_SUCCESS("Xuất bản điều khoản dịch vụ thành công"),
    GET_TERM_OF_SERVICE_STATISTIC_SUCCESS("Lấy thống kê điều khoản dịch vụ thành công"),
    GET_TERM_OF_SERVICE_DETAIL_SUCCESS("Lấy thông tin chi tiết của điều khoản dịch vụ thành công"),

    CREATE_NEW_QUERY_SESSION_SUCCESS("Tạo phiên chat mới thành công"),
    UPDATE_QUERY_SESSION_SUCCESS("Chỉnh sửa phiên chat mới thành công"),
    DELETE_QUERY_SESSION_SUCCESS("Xóa phiên chat mới thành công"),
    GET_ALL_QUERY_SESSION_BY_USER_SUCCESS("Lấy phiên chat của người dùng thành công"),

    GET_ALL_AI_ANSWER_CITATION_BY_ANSWER_SUCCESS("Lấy tất cả các trích dẫn của câu trả lời thành công"),

    GET_ALL_MESSAGE_BY_SESSION_SUCCESS("Lấy tất cả các tin nhắn của phiên chat thành công"),
    GET_ALL_AIANSWER_BY_SESSION_SUCCESS("Lấy tất cả các tin nhắn AI của phiên chat thành công"),
    GET_ALL_AIANSWER_BY_MESSAGE_SUCCESS("Lấy tin nhắn AI thành công"),
    DELETE_SESSION_SUCCESS("Xóa phiên thành công"),
    BOOKMARK_SUCCESS("Đánh dấu phiên thành công"),
    UNBOOKMARK_SUCCESS("Bỏ đánh dấu phiên thành công"),
    RENAME_SESSION_SUCCESS("Đổi tên phiên chat thành công"),
    CREATE_AI_ANSWER_FEEDBACK_SUCCESS("Tạo đánh giá cho câu trả lời của AI thành công"),
    SEARCH_QUERY_SESSION_SUCCESS("Tìm kiếm phiên chat thành công"),

    CREATE_SUGGESTED_QUESTION_CATEGORY_SUCCESS("Tạo chủ đề câu hỏi gợi ý thành công"),
    GET_ALL_SUGGESTED_QUESTION_CATEGORY_SUCCESS("Lấy danh sách chủ đề câu hỏi gợi ý thành công"),
    GET_DETAIL_SUGGESTED_QUESTION_CATEGORY_SUCCESS("Lấy chi tiết chủ đề câu hỏi gợi ý thành công"),
    UPDATE_SUGGESTED_QUESTION_CATEGORY_SUCCESS("Cập nhật chủ đề câu hỏi gợi ý thành công"),
    DELETE_SUGGESTED_QUESTION_CATEGORY_SUCCESS("Xóa chủ đề câu hỏi gợi ý thành công"),

    CREATE_SUGGESTED_QUESTION_SUCCESS("Tạo câu hỏi gợi ý thành công"),
    GET_ALL_SUGGESTED_QUESTION_SUCCESS("Lấy danh sách câu hỏi gợi ý thành công"),
    SEARCH_SUGGESTED_QUESTION_SUCCESS("Tìm kiếm câu hỏi gợi ý thành công"),
    GET_DETAIL_SUGGESTED_QUESTION_SUCCESS("Lấy chi tiết câu hỏi gợi ý thành công"),
    UPDATE_SUGGESTED_QUESTION_SUCCESS("Cập nhật câu hỏi gợi ý thành công"),
    DELETE_SUGGESTED_QUESTION_SUCCESS("Xóa câu hỏi gợi ý thành công"),

    EMBED_ALL_DATA_SUCCESS("Embed thành công tất cả data"),
    EMBED_ARTICLE_SUCCESS("Embed thành công tất cả các điều"),
    EMBED_CLAUSE_SUCCESS("Embed thành công tất cả các khoản"),
    EMBED_SCENARIO_SUCCESS("Embed thành công tất cả tình huống khoản"),
    EMBED_PRECEDENT_SUCCESS("Embed thành công tất cả tình huống án lệ"),
    EMBED_QUERY_MESSAGE_SUCCESS("Embed các câu hỏi của người dùng thành công"),
    EMBED_AI_ANSWER_SUCCESS("Embed thành công tất cả các câu trả lời đã được đánh giá"),
    AI_RESPONSE_SUCCESS("AI phản hồi người dùng thành công"),

    // Bookmark
    CREATE_BOOKMARK_SUCCESS("Tài liệu được lưu thành công"),
    DELETE_BOOKMARK_SUCCESS("Tài liệu được xóa khỏi danh sách lưu thành công"),
    GET_BOOKMARK_SUCCESS("Lấy danh sách tài liệu đã lưu thành công"),
    COUNT_BOOKMARK_SUCCESS("Đếm số lượng tài liệu đã lưu thành công"),

    FILTER_USER_SUCCESS("Lọc người dùng thành công"),
    CREATE_ACCOUNT_SUCCESS("Tạo tài khoản thành công"),
    GET_USER_STATISTIC_SUCCESS("Lấy số liệu thống kê người dùng thành công"),
    GET_EXPERT_DETAIL_SUCCESS("Lấy thông tin chi tiết của expert thành công"),

    CREATE_NEW_DOCUMENT_SUCCESS("Tạo luật mới thành công"),
    STATISTIC_DOCUMENT_SUCCESS("Thống kê luật thành công"),
    CREATE_OCR_JOB_SUCCESS("Tạo tiến trình OCR thành công"),
    GET_OCR_JOB_STATUS_SUCCESS("Lấy trạng thái tiến trình OCR thành công"),
    GET_OCR_JOB_RESULT_SUCCESS("Lấy kết quả tiến trình OCR thành công"),
    CANCEL_OCR_JOB_SUCCESS("Hủy tiến trình OCR thành công"),;

    private final String message;

    MessageCode(String message) {
        this.message = message;
    }
}
