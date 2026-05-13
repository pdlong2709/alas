import { animate, style, transition, trigger } from '@angular/animations';
import { Component, Input, Output, EventEmitter, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
    LUCIDE_ICONS,
    LucideAngularModule,
    LucideIconProvider,
    ChevronDown,
    Search
} from 'lucide-angular';

@Component({
    selector: 'app-custom-dropdown',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, FormsModule],
    templateUrl: './dropdown.component.html',
    providers: [
        {
            provide: LUCIDE_ICONS,
            useValue: new LucideIconProvider({
                ChevronDown,
                Search
            }),
        },
    ],
    animations: [
        trigger('dropdownAnimation', [
            transition(':enter', [
                style({ opacity: 0, transform: 'scaleY(0.8)' }),
                animate(
                    '150ms ease-out',
                    style({ opacity: 1, transform: 'scaleY(1)' })
                )
            ]),
            transition(':leave', [
                animate(
                    '120ms ease-in',
                    style({ opacity: 0, transform: 'scaleY(0.8)' })
                )
            ])
        ])
    ]
})
export class CustomDropdownComponent {

    @Input() items: (string | { label: string; value: string })[] = [];

    @Input() selected: string | null = null;

    @Input() widthClass: string = 'w-56';

    @Input() searchable: boolean = false;

    @Input() placeholder: string = 'Chọn mục';

    @Input() disabled: boolean = false;

    @Input() direction: 'up' | 'down' = 'down';

    @Output() selectedChange = new EventEmitter<{ label: string; value: string }>();
    isOpen = false;
    searchText = '';

    constructor(private elementRef: ElementRef) {}

    @HostListener('document:click', ['$event'])
    onClickOutside(event: Event): void {
        if (!this.elementRef.nativeElement.contains(event.target)) {
            this.isOpen = false;
            this.searchText = '';
        }
    }

    toggle() {
        if (this.disabled) {
            return;
        }
        this.isOpen = !this.isOpen;
        if (!this.isOpen) {
            this.searchText = '';
        }
    }

    get filteredItems(): (string | { label: string; value: string })[] {
        if (!this.searchText.trim()) return this.items;
        const query = this.searchText.toLowerCase().trim();
        return this.items.filter(item => this.getLabel(item).toLowerCase().includes(query));
    }

    selectItem(item: string | { label: string; value: string }) {
        if (this.disabled) {
            return;
        }
        const label = this.getLabel(item);
        const value = this.getValue(item);

        this.selected = label;
        this.selectedChange.emit({ label, value });
        this.isOpen = false;
        this.searchText = '';
    }

    getLabel(item: string | { label: string; value: string }): string {
        return typeof item === 'string' ? item : item.label;
    }

    getValue(item: string | { label: string; value: string }): string {
        return typeof item === 'string' ? item : item.value;
    }
}