import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    name: 'datePipe',
    standalone: true
})
export class DatePipe implements PipeTransform {
    transform(date?: string | null): string {
        if (!date) return 'Không giới hạn';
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

}