export function slugify(text: string): string {
    return text
        .toLowerCase()                      // chuyển thành chữ thường
        .replace(/đ/g, 'd')                  // thay thế chữ đ thành d (trường hợp đặc biệt trong tiếng Việt)
        .normalize('NFD')                   // tách dấu ra khỏi chữ cái
        .replace(/[\u0300-\u036f]/g, '')    // loại bỏ dấu
        .replace(/[^a-z0-9]+/g, '-')        // thay thế khoảng trắng và ký tự đặc biệt bằng dấu gạch ngang 
        .replace(/(^-|-$)/g, '');           // loại bỏ dấu gạch ngang ở đầu và cuối chuỗi
}
