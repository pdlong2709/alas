import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewChecked,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';
import { LucideAngularModule } from 'lucide-angular';
import { AiChatGuestService } from '../../services/ai-chat-guest.service';
import { ChatMessage, ChatHistory } from '../../../models/ai-chat-guest.model';

@Component({
  selector: 'app-ai-chat-guest',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
  ],
  templateUrl: './ai-chat-guest.component.html',
})
export class AiChatGuestComponent
  implements OnInit, OnDestroy, AfterViewChecked
{
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  messages: ChatMessage[] = [];
  chatHistory: ChatHistory[] = [];
  currentMessage: string = '';
  currentSessionId: string;
  isLoading: boolean = false;

  suggestedQuestions: string[] = [
    'Tôi vừa tốt nghiệp, thực tập tại công ty có được trả lương không?',
    'Quy trình ly hôn đơn phương như thế nào?',
    'Khi mua đất cần những giấy tờ gì để đảm bảo an toàn pháp lý?',
    'Làm thế nào để đòi nợ khi không có giấy vay?',
    'Quy định về bảo hiểm thất nghiệp cho người lao động?',
    'Thủ tục đăng ký kết hôn với người nước ngoài?',
  ];

  private destroy$ = new Subject<void>();

  constructor(private aiChatService: AiChatGuestService) {
    this.currentSessionId = this.aiChatService.generateSessionId();
  }

  ngOnInit(): void {
    this.loadChatHistory();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {}
  }

  // Helper method for message bubble classes
  getMessageBubbleClass(role: string): string {
    if (role === 'user') {
      return 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md';
    }
    return 'bg-white text-slate-900 border border-slate-200 shadow-sm';
  }

  loadChatHistory(): void {
    this.chatHistory = this.aiChatService.getChatHistory();
  }

  startNewChat(): void {
    this.currentSessionId = this.aiChatService.generateSessionId();
    this.messages = [];
    this.currentMessage = '';
    // Focus on input after starting new chat
    setTimeout(() => {
      if (this.messageInput) {
        this.messageInput.nativeElement.focus();
      }
    }, 100);
  }

  loadChatSession(sessionId: string): void {
    this.currentSessionId = sessionId;
    this.messages = this.aiChatService.getMessagesFromStorage(sessionId);
  }

  deleteChat(event: Event, sessionId: string): void {
    event.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa cuộc trò chuyện này?')) {
      this.aiChatService.deleteSession(sessionId);
      this.loadChatHistory();

      if (this.currentSessionId === sessionId) {
        this.startNewChat();
      }
    }
  }

  clearAllHistory(): void {
    if (confirm('Bạn có chắc chắn muốn xóa tất cả lịch sử trò chuyện?')) {
      this.aiChatService.clearAllHistory();
      this.loadChatHistory();
      this.startNewChat();
    }
  }

  clearCurrentChat(): void {
    if (
      this.messages.length > 0 &&
      confirm('Bạn có chắc chắn muốn xóa cuộc trò chuyện hiện tại?')
    ) {
      this.aiChatService.deleteSession(this.currentSessionId);
      this.startNewChat();
      this.loadChatHistory();
    }
  }

  sendSuggestedQuestion(question: string): void {
    this.currentMessage = question;
    this.sendMessage();
  }

  onEnterWrapper(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (!keyboardEvent.shiftKey) {
      keyboardEvent.preventDefault();
      this.sendMessage();
    }
  }

  sendMessage(): void {
    const messageContent = this.currentMessage.trim();
    if (!messageContent || this.isLoading) return;

    // Tạo tin nhắn user
    const userMessage: ChatMessage = {
      id: this.generateMessageId(),
      content: messageContent,
      role: 'user',
      timestamp: new Date(),
      status: 'sent',
    };

    this.messages.push(userMessage);
    this.saveMessages();
    this.currentMessage = '';
    this.isLoading = true;

    // Gọi API
    this.aiChatService
      .sendMessage(messageContent)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const assistantMessage: ChatMessage = {
            id: this.generateMessageId(),
            content: response.data.explanation,
            role: 'ai',
            timestamp: new Date(),
            status: 'sent',
            applicableLaws: response.data.applicableLaws || [],
            similarCases: response.data.similarCases || '',
            recommendedActions: response.data.recommendedActions || [],
          };

          this.messages.push(assistantMessage);
          this.saveMessages();
          this.isLoading = false;
          this.loadChatHistory(); // Refresh history
        },
        error: (error) => {
          console.error('Error sending message:', error);

          const errorMessage: ChatMessage = {
            id: this.generateMessageId(),
            content: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.',
            role: 'ai',
            timestamp: new Date(),
            status: 'error',
            applicableLaws: [],
            similarCases: '',
            recommendedActions: [],
          };

          this.messages.push(errorMessage);
          this.saveMessages();
          this.isLoading = false;
        },
      });
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private saveMessages(): void {
    this.aiChatService.saveMessagesToStorage(
      this.messages,
      this.currentSessionId,
    );
  }

  formatTimestamp(date: Date): string {
    if (!date) return '';
    
    const now = new Date();
    const messageDate = new Date(date);
    const diffInHours =
      (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else if (diffInHours < 48) {
      return (
        'Hôm qua, ' +
        messageDate.toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } else {
      return messageDate.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
}