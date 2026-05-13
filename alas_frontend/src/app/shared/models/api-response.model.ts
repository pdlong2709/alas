export interface ApiResponse<T> {
    status: string;
    message?: string;
    data?: T;
}

export interface Page<T> {
    content: T[];              // Mảng dữ liệu chứa các Object (ví dụ: LegalScenarioResponse)
    totalElements: number;     // Tổng số bản ghi
    totalPages: number;        // Tổng số trang
    size: number;              // Kích thước trang
    number: number;            // Trang hiện tại (0-based index)
    first: boolean;            // Cờ đánh dấu trang đầu
    last: boolean;             // Cờ đánh dấu trang cuối
    numberOfElements: number;  // Số lượng element của trang hiện tại
    empty: boolean;            // Cờ báo hiệu mảng content có rỗng không
}

export interface PageInfo {
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
    numberOfElements: number;
    empty: boolean;
}