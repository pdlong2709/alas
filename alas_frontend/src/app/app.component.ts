import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
// import { ToastComponent } from './shared/components/toast/pages/toast.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { ScrollToTopService } from './shared/components/scroll-top/scroll-to-top.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatSlideToggleModule, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  constructor(private scrollToTopService: ScrollToTopService) {
    // Service tự động khởi tạo và bắt đầu lắng nghe router events
  }
}
