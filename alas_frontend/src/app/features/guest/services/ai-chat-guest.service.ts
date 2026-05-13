import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ChatRequest, ChatResponse, ChatMessage, ChatHistory } from '../../models/ai-chat-guest.model';

@Injectable({
  providedIn: 'root'
})
export class AiChatGuestService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/ai`;

  sendMessage(situation: string): Observable<ChatResponse> {
    const request: ChatRequest = { situation };
    return this.http.post<ChatResponse>(`${this.baseUrl}/guest-consulting`, request);
  }

  // Lưu tin nhắn vào localStorage
  saveMessagesToStorage(messages: ChatMessage[], sessionId: string): void {
    localStorage.setItem(`chat_${sessionId}`, JSON.stringify(messages));
  }

  // Lấy tin nhắn từ localStorage
  getMessagesFromStorage(sessionId: string): ChatMessage[] {
    const stored = localStorage.getItem(`chat_${sessionId}`);
    if (stored) {
      const messages = JSON.parse(stored);
      // Chuyển đổi timestamp string thành Date object
      return messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    }
    return [];
  }

  // Tạo session ID mới
  generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Lấy lịch sử chat
  getChatHistory(): ChatHistory[] {
    const history: ChatHistory[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('chat_')) {
        const messages = this.getMessagesFromStorage(key.replace('chat_', ''));
        if (messages.length > 0) {
          const userMessages = messages.filter(m => m.role === 'user');
          history.push({
            id: key.replace('chat_', ''),
            title: userMessages[0]?.content.substring(0, 50) + '...' || 'Cuộc trò chuyện mới',
            lastMessage: messages[messages.length - 1].content.substring(0, 100),
            timestamp: messages[messages.length - 1].timestamp,
            messageCount: messages.length
          });
        }
      }
    }
    return history.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  // Xóa session chat
  deleteSession(sessionId: string): void {
    localStorage.removeItem(`chat_${sessionId}`);
  }

  // Xóa tất cả lịch sử
  clearAllHistory(): void {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('chat_')) {
        keys.push(key);
      }
    }
    keys.forEach(key => localStorage.removeItem(key));
  }
}