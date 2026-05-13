export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'ai';
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
  applicableLaws?: string[];
  similarCases?: string;
  recommendedActions?: string[];
}

export interface ChatRequest {
  situation: string;
}

export interface ChatResponse {
  status: string;
  message: string;
  data: {
    explanation: string;
    applicableLaws: string[];
    similarCases: string;
    recommendedActions: string[];
  };
}

export interface ChatHistory {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
}