export function formatDate(date?: string | null): string {
    if (!date || date.includes('9999')) return 'Còn hiệu lực';
    try {
        return new Date(date).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    } catch {
        return date;
    }
}

export function formatDateTime(date?: string | null): string {
    if (!date || date.includes('9999')) return 'Còn hiệu lực';
    try {
        return new Date(date).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch {
        return date;
    }
}