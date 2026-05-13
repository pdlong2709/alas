package com.alas.backend.exception;

public enum ErrorCode {

    USER_NOT_FOUND("USER_NOT_FOUND", "Không tìm thấy người dùng", 404),

    EMPTY_USER("EMPTY_USER", "Người dùng không được để trống", 404),

    INVALID_CREDENTIALS("INVALID_CREDENTIALS", "Email/số điện thoại hoặc mật khẩu không chính xác", 401),

    BLANK_NAME("BLANK_NAME", "Tên không được để trống", 400),

    BLANK_PASSWORD("BLANK_PASSWORD", "Mật khẩu không được để trống", 400),

    BLANK_REPASSWORD("BLANK_REPASSWORD", "Mật khẩu xác nhận không được để trống", 400),

    ACCESS_DENIED("ACCESS_DENIED", "Bạn không có quyền truy cập", 401),

    NOT_AN_EXPERT("NOT_AN_EXPERT", "Không phải là chuyên gia", 401),

    INTERNAL_ERROR("INTERNAL_ERROR", "Lỗi hệ thống, vui lòng thử lại sau", 500),

    EMAIL_ALREADY_EXISTS("EMAIL_ALREADY_EXISTS", "Email này đã được đăng ký", 409),

    EMPTY_EMAIL("EMPTY_EMAIL", "Email không được để trống", 400),

    ACCOUNT_LOCKED("ACCOUNT_LOCKED", "Tài khoản đã bị khóa", 403),

    INVALID_OTP("INVALID_OTP", "Mã OTP không hợp lệ", 400), OTP_EXPIRED("OTP_EXPIRED", "Mã OTP đã hết hạn", 400),

    SEND_EMAIL_FAILED("SEND_EMAIL_FAILED", "Gửi email thất bại", 500),

    PASSWORD_NOT_MATCH("PASSWORD_NOT_MATCH", "Mật khẩu và mật khẩu xác nhận không khớp", 400),

    PASSWORD_TOO_SHORT("PASSWORD_TOO_SHORT", "Mật khẩu phải có ít nhất 6 ký tự", 400),

    DUPLICATE_PASSWORD("DUPLICATE_PASSWORD", "Mật khẩu mới phải khác mật khẩu cũ", 400),

    INCORRECT_PASSWORD("INCORRECT_PASSWORD", "Mật khẩu cũ không chính xác", 400),

    MUST_NOT_CHANGE_PASSWORD("MUST_NOT_CHANGE_PASSWORD", "Xin lỗi do bạn đăng nhập bằng google nên không thể đổi được mật khẩu", 400),

    INVALID_GOOGLE_TOKEN("INVALID_GOOGLE_TOKEN", "Token Google không hợp lệ", 401),

    EMPTY_PRIVACYPOLICY("EMPTY_PRIVACYPOLICY", "Chưa có chính sách bảo mật nào", 404),

    EMPTY_LEGAL_DOCUMENT("EMPTY_LEGAL_DOCUMENT", "Luật không được để trống", 400),

    DOCUMENT_ALREADY_INVALID("DOCUMENT_ALREADY_INVALID", "Tài liệu này đã hết hiệu lực", 400),

    UNSUPPORTED_DOCUMENT_STATUS("UNSUPPORTED_DOCUMENT_STATUS", "Trạng thái tài liệu hiện tại không thực hiện bất kỳ thao tác nào", 400),

    EMPTY_LEGAL_CHAPTER("EMPTY_LEGAL_CHAPTER", "Chương không được để trống", 400),

    EMPTY_LEGAL_SECTION("EMPTY_LEGAL_SECTION", "Mục không được để trống", 400),

    EMPTY_LEGAL_ARTICLE("EMPTY_LEGAL_ARTICLE", "Điều không được để trống", 400),

    EMPTY_LEGAL_CLAUSE("EMPTY_LEGAL_CLAUSE", "Khoản không được để trống", 400),

    DUPLICATE_LEGAL_CLAUSE_NUMBER("DUPLICATE_LEGAL_CLAUSE_NUMBER", "Số khoản không được trùng nhau", 400),

    DUPLICATE_LEGAL_ARTICLE_NUMBER("DUPLICATE_LEGAL_ARTICLE_NUMBER", "Số điều trong cùng phạm vi không được trùng nhau", 400),

    DUPLICATE_LEGAL_SECTION_NUMBER("DUPLICATE_LEGAL_SECTION_NUMBER", "Số mục trong cùng chương không được trùng nhau", 400),

    DUPLICATE_LEGAL_CHAPTER_NUMBER("DUPLICATE_LEGAL_CHAPTER_NUMBER", "Số chương trong cùng tài liệu không được trùng nhau", 400),

    EMPTY_PRECEDENT("EMPTY_PRECEDENT", "Án lệ không được để trống", 400),

    NOT_FOUND_LEGAL_DOCUMENT("NOT_FOUND_LEGAL_DOCUMENT", "Không tìm thấy tài liệu này", 404),

    NOT_RELATION_SELF("NOT_RELATION_SELF", "Không được liên kết chính nó", 400),

    RELATION_ALREADY_EXIST("RELATION_ALREADY_EXIST", "Liên kết này đã tồn tại", 400),

    NOT_FOUND_RELATION("NOT_FOUND_RELATION", "Không tìm thấy mối quan hệ", 400),

    INVALID_RELATIONSHIP_TYPE("INVALID_RELATIONSHIP_TYPE", "Loại quan hệ không hợp lệ", 400),

    NOT_YET_CHANGE_RELATION("NOT_YET_CHANGE_RELATION", "Bạn chưa thay đổi gì nên chưa cập nhật đươc", 400),

    EXIST_RELATION("EXIST_RELATION", "Quan hệ đã tồn tại", 400),

    EMPTY_RELATION_TYPE("EMPTY_RELATION_TYPE", "Loại quan hệ bị trống", 400),

    INVALID_REFERENCE_MISSING_DOCUMENT("INVALID_REFERENCE_MISSING_DOCUMENT", "Nguồn và đích không được để trống", 400),

    INVALID_REFERENCE_SAME_DOCUMENT("INVALID_REFERENCE_SAME_DOCUMENT", "Nguồn và đích không được giống nhau", 400),

    DUPLICATE_RELATIONSHIP("DUPLICATE_RELATIONSHIP", "Quan hệ bị trùng lặp", 400),

    INVALID_EFFECTIVE_DATE_FORMAT("INVALID_EFFECTIVE_DATE_FORMAT", "Định dạng ngày không chính xác", 400),

    INVALID_SUB_RELATIONSHIP_EMPTY_UNITS("INVALID_SUB_RELATIONSHIP_EMPTY_UNITS", "Không được để cả nguồn lẫn đích đều rỗng", 400),

    DUPLICATE_SUB_RELATIONSHIP("DUPLICATE_SUB_RELATIONSHIP", "Quan hệ chi tiết đã tồn tại", 400),

    INVALID_SUB_RELATIONSHIP_MISSING_GROUP("INVALID_SUB_RELATIONSHIP_MISSING_GROUP", "Thiếu nhóm quan hệ chi tiết", 400),

    NOT_FOUND_SUB_RELATIONSHIP_GROUP("NOT_FOUND_SUB_RELATIONSHIP_GROUP", "Không tìm thấy nhóm quan hệ chi tiết", 400),

    INVALID_REFERENCE_UNIT_TYPE("INVALID_REFERENCE_UNIT_TYPE", "Loại reference unit không hợp lệ hoặc bị thiếu", 400),

    INVALID_REFERENCE_UNIT_ID("INVALID_REFERENCE_UNIT_ID", "Id của reference unit không được để trống", 400),

    NOT_FOUND_REFERENCE_UNIT("NOT_FOUND_REFERENCE_UNIT", "Không tìm thấy reference unit", 404),

    REFERENCE_UNIT_NOT_BELONG_TO_DOCUMENT("REFERENCE_UNIT_NOT_BELONG_TO_DOCUMENT", "Reference unit không thuộc document hiện tại", 400),

    EMPTY_RELATION("EMPTY_RELATION", "Mối quan hệ đang bị trống", 400),

    NOT_FOUND_LEGAL_CHAPTER("NOT_FOUND_LEGAL_CHAPTER", "Không tìm thấy chương này", 404),

    NOT_FOUND_LEGAL_SECTION("NOT_FOUND_LEGAL_SECTION", "Không tìm thấy mục này", 404),

    NOT_FOUND_LEGAL_ARTICLE("NOT_FOUND_LEGAL_ARTICLE", "Không tìm thấy điều này", 404),

    NOT_FOUND_LEGAL_CLAUSE("NOT_FOUND_LEGAL_CLAUSE", "Không tìm thấy khoản này", 404),

    INVALID_UNIT_TYPE("INVALID_UNIT_TYPE", "Loại tham chiếu không phù hợp", 400),

    NOT_FOUND_LEGAL_PRECEDENT("NOT_FOUND_LEGAL_PRECEDENT", "Không tìm thấy án lệ này", 404),

    EMPTY_REFRESH_TOKEN("EMPTY_REFRESH_TOKEN", "Không có token được gửi", 401),

    REFRESH_TOKEN_NOT_FOUND("REFRESH_TOKEN_NOT_FOUND", "Không tìm thấy refresh token", 401),

    REFRESH_TOKEN_REUSED("REFRESH_TOKEN_REUSED", "Phát hiện bất thường trong phiên đăng nhập. Vui lòng đăng nhập lại.", 401),

    REFRESH_TOKEN_EXPIRED("REFRESH_TOKEN_EXPIRED", "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", 401),

    UPLOAD_IMAGE_ERROR("UPLOAD_IMAGE_ERROR", "Có lỗi xảy ra khi upload ảnh", 400),

    NOT_FOUND_SCENARIO("NOT_FOUND_SCENARIO", "Không tìm thấy tình huống pháp lý", 404),

    NOT_FOUND_TERM_OF_SERVICE("NOT_FOUND_TERM_OF_SERVICE", "Không tìm thấy điều khoản dịch vụ", 404),

    // ===== Scenario validation =====
    SCENARIO_REQUEST_NULL("SCENARIO_REQUEST_NULL", "Yêu cầu không được để trống", 400),
    SCENARIO_TITLE_REQUIRED("SCENARIO_TITLE_REQUIRED", "Tiêu đề không được để trống", 400),
    SCENARIO_SUMMARY_REQUIRED("SCENARIO_SUMMARY_REQUIRED", "Tóm tắt không được để trống", 400),
    SCENARIO_DESCRIPTION_REQUIRED("SCENARIO_DESCRIPTION_REQUIRED", "Mô tả tình huống không được để trống", 400),
    SCENARIO_QUESTION_REQUIRED("SCENARIO_QUESTION_REQUIRED", "Câu hỏi pháp lý không được để trống", 400),
    SCENARIO_ANALYSIS_REQUIRED("SCENARIO_ANALYSIS_REQUIRED", "Phân tích pháp lý không được để trống", 400),
    SCENARIO_ANSWER_REQUIRED("SCENARIO_ANSWER_REQUIRED", "Câu trả lời không được để trống", 400),
    SCENARIO_CATEGORY_REQUIRED("SCENARIO_CATEGORY_REQUIRED", "Danh mục pháp lý không được để trống", 400),
    SCENARIO_STATUS_REQUIRED("SCENARIO_STATUS_REQUIRED", "Trạng thái tình huống không được để trống", 400),
    SCENARIO_INVALID_USER("SCENARIO_INVALID_USER", "ID người dùng không hợp lệ", 400),
    SCENARIO_INVALID_ID("SCENARIO_INVALID_ID", "ID kịch bản pháp  dùng không hợp lệ", 400),
    SCENARIO_DUPLICATE_TITLE("SCENARIO_DUPLICATE_TITLE", "Tiêu đề tình huống đã tồn tại", 409),
    SCENARIO_INVALID_STATUS("SCENARIO_INVALID_STATUS", "Không thể sửa kịch bản khi đã được gửi hoặc đã có hiệu lực", 400),
    SCENARIO_ASSIGN_INVALID_STATUS("SCENARIO_ASSIGN_INVALID_STATUS", "Không thể đóng góp kịch bản mà chưa có hiệu lực cho AI sử dụng", 400),
    EMPTY_REFERENCE_TYPE("EMPTY_REFERENCE_TYPE", "Lọai tham chiếu không được để trống", 400),
    INVALID_REFERENCE_TYPE("INVALID_REFERENCE_TYPE", "Lọai tham chiếu này không hợp lệ", 400),
    EMPTY_REFERENCE_ID("EMPTY_REFERENCE_ID", "Tham chiếu không được để trống", 400),
    NOT_FOUND_REFERENCE("NOT_FOUND_REFERENCE", "Không tìm thấy tham chiếu này", 404),
    SCENARIO_ASSIGN_TRUE("SCENARIO_ASSIGN_TRUE", "Kịch bản này đã được đóng góp cho AI sử dụng rồi", 400),
    SCENARIO_ASSIGN_FALSE("SCENARIO_ASSIGN_FALSE", "Kịch bản này vẫn chưa được đóng góp cho AI sử dụng nên không thể bỏ đóng góp", 400),
    SCENARIO_UNASSIGN_LACK_REASON("SCENARIO_UNASSIGN_LACK_REASON", "Lý do bỏ đóng góp kịch bản cho AI đang bị trống", 400),
    SCENARIO_SUBMIT_INVALID_STATUS("SCENARIO_INVALID_STATUS", "Không thể đóng góp kịch bản khi đã được gửi hoặc đã có hiệu lực", 400),
    SCENARIO_SUBMIT_NOT_UPDATE("SCENARIO_SUBMIT_NOT_UPDATE", "Kịch bản bị từ chối mà chưa sửa lại lỗi thì chưa thể đóng góp được", 400),
    SCENARIO_SUBMIT_EMPTY_REFERENCE("SCENARIO_SUBMIT_EMPTY_REFERENCE", "Không thể đóng góp kịch bản khi chưa thêm các điều luật liên quan", 400),
    NOT_COUNT_DELETED_SCENARIO("NOT_COUNT_DELETED_SCENARIO", "Không thể thống kê các kịch bản đã bị xóa", 400),

    EMPTY_SCENARIO("EMPTY_SCENARIO", "Tình huống không được để trống", 400),
    MUST_EMPTY_CLAUSE("MUST_EMPTY_CLAUSE", "Do kiểu tham chiếu là Điều nên không được điền khoản", 400),
    DUPLICATE_SCENARIO_REFERENCE("DUPLICATE_SCENARIO_REFERENCE", "Tham chiếu này đã được tạo rồi", 400),

    EMPTY_NOTIFICATION_TYPE("EMPTY_NOTIFICATION_TYPE", "Loại thông báo không được để trống", 400),
    EMPTY_NOTIFICATION_TITLE("EMPTY_NOTIFICATION_TITLE", "Tiêu đề thông báo không được để trống", 400),
    EMPTY_NOTIFICATION_MESSAGE("EMPTY_NOTIFICATION_MESSAGE", "Nội dung thông báo không được để trống", 400),
    EMPTY_NOTIFICATION_TARGET_TYPE("EMPTY_NOTIFICATION_TARGET_TYPE", "Loại điểm đến không được để trông", 400),
    EMPTY_NOTIFICATION_TARGET("EMPTY_NOTIFICATION_TARGET", "Điểm đến không được để trông", 400),
    EMPTY_NOTIFICATION("EMPTY_NOTIFICATION", "Thông báo không được để trống", 400),
    NOT_FOUND_NOTIFICATION("NOT_FOUND_NOTIFICATION", "Không tìm thấy thông báo", 404),
    NOTIFICATION_ALREADY_READ("NOTIFICATION_ALREADY_READ", "Thông báo này đã được đọc", 400),

    EMPTY_AI_ANSWER("EMPTY_AI_ANSWER","Câu trả lời của AI đang bị trống", 400),
    EMPTY_STATUS_REVIEW("EMPTY_STATUS_REVIEW", "Trạng thái đánh giá đạng bị trống", 400),
    MUST_EXPLANATION("MUST_EXPLANATION", "Cần có phần giải thích đã chỉnh sửa khi trạng thái là CẬP NHẬT", 400),
    NOT_FOUND_AI_ANSWER("NOT_FOUND_AI_ANSWER", "Không tìm thấy câu trả lời của AI", 404),
    MUST_NOT_REVIEW("MUST_NOT_REVIEW", "Không đánh giá lại câu trả lời AI đã được lưu trữ", 400),

    USER_ALREADY_BANNED("USER_ALREADY_BANNED", "Tài khoản này đã bị khóa rồi", 400),
    USER_ALREADY_ACTIVE("USER_ALREADY_ACTIVE", "Tài khoản này đang hoạt động, không cần mở khóa", 400),
    CANNOT_BAN_SELF("CANNOT_BAN_SELF", "Không thể tự khóa tài khoản của bản thân", 400),

    EMPTY_BAN_REASON("EMPTY_BAN_REASON", "Lý do cấm không được để trống", 400),
    EMPTY_UNBAN_REASON("EMPTY_UNBAN_REASON", "Lý do bỏ cấm không được để trống", 400),

    EMPTY_REJECT_REASON("EMPTY_REJECT_REASON", "Lý do từ chối không được để trống", 400),
    SCENARIO_REJECT_INVALID_STATUS("SCENARIO_REJECT_INVALID_STATUS", "Chỉ có thể từ chối kịch bản đang chờ duyệt", 400),
    SCENARIO_APPROVE_INVALID_STATUS("SCENARIO_APPROVE_INVALID_STATUS", "Chỉ có thể duyệt kịch bản đang chờ duyệt", 400),
    SCENARIO_DELETE_INVALID_STATUS("SCENARIO_DELETE_INVALID_STATUS", "Chỉ có thể xóa kịch bản nháp, bị từ chối, chờ duyệt và đã duyệt", 400),
    EMPTY_SCENARIO_DELETE_REASON("EMPTY_SCENARIO_DELETE_REASON", "Lý do xóa không được để trống",400),
    SCENARIO_UNASSIGN_PENDING_UNASSIGN("SCENARIO_UNASSIGN_PENDING_UNASSIGN", "Tình huống này đang ở trạng thái chờ bỏ gán AI", 400),
    SCENARIO_UNASSIGN_INVALID_STATUS("SCENARIO_UNASSIGN_INVALID_STATUS", "Chỉ có thể bỏ gán tình huống cho AI khi ở trạng thái đã duyệt", 400),
    SCENARIO_HANDLE_DELETE_INVALID_STATUS("SCENARIO_HANDLE_DELETE_INVALID_STATUS", "Chỉ có thể chấp nhận/từ chối kịch bản trong trạng thái chờ xóa", 400),
    SCENARIO_HANDLE_UNASSIGN_INVALID_STATUS("SCENARIO_HANDLE_UNASSIGN_INVALID_STATUS", "Chỉ có thể chấp nhận/từ chối kịch bản trong trạng thái chờ bỏ gán AI", 400),

    EMPTY_HANDLE_ACTION_TYPE("EMPTY_HANDLE_ACTION_TYPE", "Loại hành động xử lý không được để trống", 400),
    INVALID_HANDLE_ACTION_TYPE("INVALID_HANDLE_ACTION_TYPE", "Loại hành động xử lý không hợp lệ", 400),

    // ===== Precedent validation =====
    EMPTY_PRECEDENT_NUMBER("EMPTY_PRECEDENT_NUMBER", "Số án lệ không được để trống", 400),
    EMPTY_PRECEDENT_TITLE("EMPTY_PRECEDENT_TITLE", "Tiêu đề án lệ không được để trống", 400),
    EMPTY_PRECEDENT_CONTENT("EMPTY_PRECEDENT_CONTENT", "Nội dung án lệ không được để trống", 400),
    EMPTY_APPROVAL_DATE("EMPTY_APPROVAL_DATE", "Ngày duyệt án lệ không được để trống", 400),
    EMPTY_ANNOUNCEMENT_DATE("EMPTY_ANNOUNCEMENT_DATE", "Ngày công bố án lệ không được để trống", 400),
    DUPLICATE_PRECEDENT_NUMBER("DUPLICATE_PRECEDENT_NUMBER", "Số án lệ đã tồn tại", 409),
    DUPLICATE_ANNOUNCEMENT_NUMBER("DUPLICATE_ANNOUNCEMENT_NUMBER", "Số công bố đã tồn tại", 409),
    DUPLICATE_PRECEDENT_TITLE("DUPLICATE_PRECEDENT_TITLE", "Tiêu đề án lệ đã tồn tại", 409),
    ONLY_DRAFT_PRECEDENT_CAN_BE_DELETED("ONLY_DRAFT_PRECEDENT_CAN_BE_DELETED", "Chỉ có thể xóa án lệ ở trạng thái nháp", 400),
    ONLY_DRAFT_PRECEDENT_CAN_BE_PUBLISHED("ONLY_DRAFT_PRECEDENT_CAN_BE_PUBLISHED", "Chỉ có thể xuất bản án lệ ở trạng thái nháp", 400),
    ONLY_DRAFT_PRECEDENT_CAN_BE_EDITED("ONLY_DRAFT_PRECEDENT_CAN_BE_EDITED", "Chỉ có thể chỉnh sửa án lệ ở trạng thái nháp", 400),
    ONLY_VALID_PRECEDENT_CAN_BE_UNPUBLISHED("ONLY_VALID_PRECEDENT_CAN_BE_UNPUBLISHED", "Chỉ có thể hủy xuất bản án lệ ở trạng thái hợp lệ", 400),
    INVALID_ANNOUNCEMENT_DATE("INVALID_ANNOUNCEMENT_DATE", "Ngày công bố phải sau ngày duyệt", 400),
    APPROVAL_DATE_IN_FUTURE("APPROVAL_DATE_IN_FUTURE", "Ngày duyệt không phải ngày tương lai", 400),
    ANNOUNCEMENT_DATE_IN_FUTURE("ANNOUNCEMENT_DATE_IN_FUTURE", "Ngày công bố không phải ngày tương lai", 400),

    // ===== Privacy Policy validation =====
    EMPTY_PRIVACY_POLICY_ID("EMPTY_PRIVACY_POLICY_ID", "ID chính sách bảo mật không được để trống", 400),
    EMPTY_PRIVACY_POLICY_TITLE("EMPTY_PRIVACY_POLICY_TITLE", "Tiêu đề chính sách bảo mật không được để trống", 400),
    EMPTY_PRIVACY_POLICY_CONTENT("EMPTY_PRIVACY_POLICY_CONTENT", "Nội dung chính sách bảo mật không được để trống", 400),
    EMPTY_PRIVACY_POLICY_VERSION("EMPTY_PRIVACY_POLICY_VERSION", "Phiên bản chính sách bảo mật không được để trống", 400),
    DUPLICATE_PRIVACY_POLICY_VERSION("DUPLICATE_PRIVACY_POLICY_VERSION", "Phiên bản chính sách bảo mật đã tồn tại", 409),
    NOT_FOUND_PRIVACY_POLICY("NOT_FOUND_PRIVACY_POLICY", "Không tìm thấy chính sách bảo mật", 404),
    PRIVACY_POLICY_NOT_DRAFT("PRIVACY_POLICY_NOT_DRAFT", "Chỉ có thể chỉnh sửa chính sách bảo mật ở trạng thái nháp", 400),
    PRIVACY_POLICY_DELETE_NOT_DRAFT("PRIVACY_POLICY_DELETE_NOT_DRAFT", "Chỉ có thể xóa chính sách bảo mật ở trạng thái nháp", 400),
    PRIVACY_POLICY_PUBLISH_NOT_DRAFT("PRIVACY_POLICY_PUBLISH_NOT_DRAFT", "Chỉ có thể xuất bản chính sách bảo mật ở trạng thái nháp", 400),
    INVALID_PRIVACY_POLICY_ID("INVALID_PRIVACY_POLICY_ID", "ID chính sách bảo mật không hợp lệ", 400),

    // ===== Term Of Service validation =====
    EMPTY_TERM_OF_SERVICE_ID("EMPTY_TERM_OF_SERVICE_ID", "ID điều khoản dịch vụ không được để trống", 400),
    EMPTY_TERM_OF_SERVICE_TITLE("EMPTY_TERM_OF_SERVICE_TITLE", "Tiêu đề điều khoản dịch vụ không được để trống", 400),
    EMPTY_TERM_OF_SERVICE_CONTENT("EMPTY_TERM_OF_SERVICE_CONTENT", "Nội dung điều khoản dịch vụ không được để trống", 400),
    EMPTY_TERM_OF_SERVICE_VERSION("EMPTY_TERM_OF_SERVICE_VERSION", "Phiên bản điều khoản dịch vụ không được để trống", 400),
    DUPLICATE_TERM_OF_SERVICE_VERSION("DUPLICATE_TERM_OF_SERVICE_VERSION", "Phiên bản điều khoản dịch vụ đã tồn tại", 409),
    TERM_OF_SERVICE_NOT_DRAFT("TERM_OF_SERVICE_NOT_DRAFT", "Chỉ có thể chỉnh sửa điều khoản dịch vụ ở trạng thái nháp", 400),
    TERM_OF_SERVICE_DELETE_NOT_DRAFT("TERM_OF_SERVICE_DELETE_NOT_DRAFT", "Chỉ có thể xóa điều khoản dịch vụ ở trạng thái nháp", 400),
    TERM_OF_SERVICE_PUBLISH_NOT_DRAFT("TERM_OF_SERVICE_PUBLISH_NOT_DRAFT", "Chỉ có thể xuất bản điều khoản dịch vụ ở trạng thái nháp", 400),
    INVALID_TERM_OF_SERVICE_ID("INVALID_TERM_OF_SERVICE_ID", "ID điều khoản dịch vụ không hợp lệ", 400),

    // ===== UserRole validation =====
    USER_NOT_ADMIN("USER_NOT_ADMIN", "Người dùng không có quyền admin", 403),
    INVALID_USER_ROLE("INVALID_USER_ROLE", "Vai trò người dùng không hợp lệ", 400),

    // ===== Query Session =====
    EMPTY_QUERY_SESSION("EMPTY_QUERY_SESSION", "Không có phiên chat nào", 400),
    EMPTY_SESSION_TITLE("EMPTY_SESSION_TITLE", "Tiêu đề đoạn chat bị trống", 400),
    NOT_FOUND_QUERY_SESSION("NOT_FOUND_QUERY_SESSION", "Không tìm thấy phiên chat này", 404),
    MUST_NOT_DELETE("MUST_NOT_DELETE", "Không thể xóa phiên chat này khi mà gửi cho chuyên gia đánh giá", 400),
    LAST_SESSION_NOT_USED("LAST_SESSION_NOT_USED", "Phiên chat bạn mới tạo chưa hỏi gì nên hãy tiếp tục sử dụng nó", 400),

    // ===== Query Message =====
    MIN_QUERY_QUESTION("MIN_QUERY_QUESTION", "Độ dài của câu hỏi tối thiểu là 4 ký tự", 400),
    MAX_QUERY_QUESTION("MAX_QUERY_QUESTION", "Độ dài của câu hỏi tối đa là 2000 ký tự", 400),
    EMPTY_QUERY_MESSAGE("EMPTY_QUERY_MESSAGE", "Không có tin nhắn nào", 400),
    EMPTY_QUERY_QUESTION("EMPTY_QUERY_QUESTION", "Câu hỏi không được để trống", 400),
    NOT_FOUND_QUERY_MESSAGE("NOT_FOUND_QUERY_MESSAGE", "Không tìm thấy tin nhắn này", 404),

    // ===== Citation =====
    EMPTY_CITATION("EMPTY_CITATION", "Hiện tại không có trích dẫn nào", 400),

    // ===== Config AI RAG =====
    MAX_RETRY_GEMINI("MAX_RETRY_GEMINI", "Đã thử nhiều lần nhưng vẫn thất bại", 429),
    EMPTY_RESPONSE_GEMINI("EMPTY_RESPONSE_GEMINI", "Không có phản hồi từ AI", 400),
    ERROR_GEMINI("ERROR_GEMINI", "Lỗi không xác đinh từ Gemini", 400),
    CANNOT_INIT_MODEL("CANNOT_INIT_MODEL", "Không thể khởi tạo model", 400),
    NOT_FOUND_API_KEY("NOT_FOUND_API_KEY", "Không tìm thấy api key", 404),
    API_KEY_LIMITED("API_KEY_LIMITED", "API Key đã hết lượt sử dụng", 400),
    AI_ANSWER_SENT_TO_EXPERT("AI_ANSWER_SENT_TO_EXPERT", "Câu trả lời đã được gửi cho chuyên gia, không thể tạo lại", 400),

    // ===== Bookmark validation =====
    BOOKMARK_REQUEST_NULL("BOOKMARK_REQUEST_NULL", "Yêu cầu không được để trống", 400),
    BOOKMARK_USER_ID_NULL("BOOKMARK_USER_ID_NULL", "ID người dùng không được để trống", 400),
    BOOKMARK_TYPE_NULL("BOOKMARK_TYPE_NULL", "Loại bookmark không được để trống", 400),
    BOOKMARK_TARGET_ID_NULL("BOOKMARK_TARGET_ID_NULL", "ID đối tượng bookmark không được để trống", 400),
    BOOKMARK_ALREADY_EXISTS("BOOKMARK_ALREADY_EXISTS", "Bạn đã lưu tài liệu này rồi", 409),
    BOOKMARK_NOT_FOUND("BOOKMARK_NOT_FOUND", "Không tìm thấy bookmark này", 404),
    BOOKMARK_ALREADY_REMOVED("BOOKMARK_ALREADY_REMOVED", "Tài liệu này không còn tồn tại", 400),

    // ===== Expert Review =====
    EXIST_REVIEW("EXIST_REVIEW", "Câu trả lời đã đươc gửi đến chuyên gia để đánh giá rồi", 400),
    NOT_MESSAGE_AI("NOT_MESSAGE_AI", "Câu trả lời này không phải do AI tạo ra", 400),
    EMPTY_EXPERT_REVIEW("EMPTY_EXPERT_REVIEW", "Đánh giá không được để trống", 400),
    NOT_FOUND_EXPERT_REVIEW("NOT_FOUND_EXPERT_REVIEW", "Không tìm thấy đánh giá này", 404),
    EMPTY_EDITED_SUMMARY("EMPTY_EDITED_SUMMARY", "Không được để trống phần tóm tắt", 400),
    EMPTY_EDITED_LEGAL_BASIS("EMPTY_EDITED_LEGAL_BASIS", "Không được để trống phần căn cứ pháp lý", 400),
    EMPTY_EDITED_ANALYSIS("EMPTY_EDITED_ANALYSIS", "Không được để trống phần phân tích chi tiết", 400),
    EMPTY_EDITED_CONCLUSION("EMPTY_EDITED_CONCLUSION", "Không được để trống phần kết luận", 400),
    EMPTY_EDITED_SIMILAR_CASES("EMPTY_EDITED_SIMILAR_CASES", "Không được để trống phần tình huống tương tự", 400),
    EMPTY_EDITED_ACTION_STEPS("EMPTY_EDITED_ACTION_STEPS", "Không được để trống phần các bước thực hiện", 400),
    EMPTY_EDITED_NOTE("EMPTY_EDITED_NOTE", "Không được để trống phần lưu ý quan trọng", 400),
    EMPTY_REVIEW_STATUS("EMPTY_REVIEW_STATUS", "Không được để trống trạng thái đánh giá", 400),
    EMPTY_REVIEW_FINAL_VERSION("EMPTY_REVIEW_FINAL_VERSION", "Phải xác định đây có phải là lần chỉnh sửa cuối cùng hay không", 400),
    NOT_FOUND_EXPERT("NOT_FOUND_EXPERT", "Hiện tại hệ thống đang không có chuyên gia", 400),
    STATUS_NOT_PENDING("STATUS_NOT_PENDING", "Khi mà đánh giá thì phải sửa lại trạng thái", 400),
    EXPERT_NOT_AVAILABLE("EXPERT_NOT_AVAILABLE", "Hiện tại không có chuyên gia nào có thể giúp đỡ bạn", 400),
    EXPERT_OVERLOADED("EXPERT_OVERLOADED", "Hiện tại các chuyên gia đang có quá nhiều câu trả lời cần giải quyết, bạn vui lòng thử lại sau", 400),

    INVALID_USER_ACCOUNT_TYPE("INVALID_USER_ACCOUNT_TYPE", "Loại tài khoản không hợp lệ", 400),
    INVALID_PHONE("INVALID_PHONE", "Số điện thoại không hợp lệ", 400),

    // ===== Suggested Question =====
    NOT_FOUND_SUGGESTED_QUESTION_CATEGORY("NOT_FOUND_SUGGESTED_QUESTION_CATEGORY", "Không tìm thấy chủ đề câu hỏi gợi ý", 404),
    NOT_FOUND_SUGGESTED_QUESTION("NOT_FOUND_SUGGESTED_QUESTION", "Không tìm thấy câu hỏi gợi ý", 404),
    DUPLICATE_SUGGESTED_QUESTION_CATEGORY_NAME("DUPLICATE_SUGGESTED_QUESTION_CATEGORY_NAME", "Tên chủ đề câu hỏi gợi ý đã tồn tại", 409),

    // ===== Create LegalDocument =====
    DUPLICATE_DOCUMENT_CODE("DUPLICATE_DOCUMENT_CODE", "Tài liệu này đã tồn tại rồi", 400),
    FAILED_TO_SAVE_DOCUMENT("FAILED_TO_SAVE_DOCUMENT", "Có lỗi xảy ra khi lưu tài liệu", 400),
    DOCUMENT_CODE_REQUIRED("DOCUMENT_CODE_REQUIRED", "Mã văn bản không được để trống", 400),
    DOCUMENT_TYPE_REQUIRED("DOCUMENT_TYPE_REQUIRED", "Loại văn bản không được để trống", 400),
    TITLE_REQUIRED("TITLE_REQUIRED", "Tiêu đề văn bản không được để trống", 400),
    ISSUING_BODY_REQUIRED("ISSUING_BODY_REQUIRED", "Cơ quan ban hành không được để trống", 400),
    ISSUE_DATE_REQUIRED("ISSUE_DATE_REQUIRED", "Ngày ban hành không được để trống", 400),
    EFFECTIVE_DATE_REQUIRED("EFFECTIVE_DATE_REQUIRED", "Ngày hiệu lực không được để trống", 400),
    EXPIRE_DATE_REQUIRED("EXPIRE_DATE_REQUIRED", "Ngày hết hiệu lực không được để trống", 400),
    INVALID_ISSUE_DATE_FUTURE("INVALID_ISSUE_DATE_FUTURE", "Ngày ban hành không được là ngày trong tương lai", 400),
    INVALID_EFFECTIVE_DATE("INVALID_EFFECTIVE_DATE", "Ngày hiệu lực phải sau hoặc bằng ngày ban hành", 400),
    INVALID_EXPIRE_DATE("INVALID_EXPIRE_DATE", "Ngày hết hiệu lực phải sau hoặc bằng ngày hiệu lực", 400),
    INVALID_CHAPTER_NUMBER("INVALID_CHAPTER_NUMBER", "Số chương không hợp lệ", 400),
    INVALID_SECTION_NUMBER("INVALID_SECTION_NUMBER", "Số mục không hợp lệ", 400),
    INVALID_ARTICLE_NUMBER("INVALID_ARTICLE_NUMBER", "Số điều không hợp lệ", 400),
    MULTIPLE_VIRTUAL_SECTION("MULTIPLE_VIRTUAL_SECTION", "Chỉ được phép tồn tại một mục ảo trong mỗi chương", 400),
    MIXED_SECTION_TYPE("MIXED_SECTION_TYPE", "Không được phép vừa có mục thật vừa có mục ảo trong cùng một chương", 400),
    ONLY_DRAFT_DOCUMENT_CAN_BE_EDITED("ONLY_DRAFT_DOCUMENT_CAN_BE_EDITED", "Chỉ chỉnh sửa được luật nếu nó là bản nháp", 400),
    VALID_DOCUMENT_ONLY_ALLOW_UPDATE_SOURCE_URL("VALID_DOCUMENT_ONLY_ALLOW_UPDATE_SOURCE_URL", "Chỉ chỉnh sửa được nguồn của luật nếu nó đã có hiệu lực", 400),
    OCR_JOB_NOT_FOUND("OCR_JOB_NOT_FOUND", "Không tìm thấy tiến trình OCR", 404),
    OCR_JOB_NOT_DONE("OCR_JOB_NOT_DONE", "Tiến trình OCR chưa hoàn tất", 400),
    OCR_JOB_CANCELLED("OCR_JOB_CANCELLED", "Tiến trình OCR đã bị hủy", 400),
    OCR_JOB_CANCEL_NOT_ALLOWED("OCR_JOB_CANCEL_NOT_ALLOWED", "Không thể hủy tiến trình OCR đã hoàn tất", 400),
    ;

    private final String code;
    private final String message;
    private final int httpStatus;

    ErrorCode(String code, String message, int httpStatus) {
        this.code = code;
        this.message = message;
        this.httpStatus = httpStatus;
    }

    public String getCode() {
        return code;
    }

    public String getMessage() {
        return message;
    }

    public int getHttpStatus() {
        return httpStatus;
    }
}
