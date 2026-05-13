// ==================== Base Models ====================
export interface ChatSession {
  id: number;
  title: string;
  status: 'OPEN' | 'CLOSED';
  complexityLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  detectedField: string;
  createdAt: string;
  closedAt: string | null;
  hasWarningSimilarCases?: boolean; 
}

export interface ChatMessage {
  id: number;
  sender: 'USER' | 'AI';
  content: string;
  createdAt: string;
}

export interface Citation {
  aiAnswerId: number;
  legalArticleNumber: number;
  legalClauseNumber: string | null;
  quote: string;
  documentTitle?: string;   
  documentCode?: string;    
  documentType?: string;    
}

export interface HierarchicalCitation {
  documentTitle: string;
  documentCode: string;
  documentType: string;
  articles: ArticleCitation[];
}

export interface ArticleCitation {
  articleNumber: number;
  articleQuote?: string | null;  
  clauses: ClauseCitation[];
}

export interface ClauseCitation {
  clauseNumber: string;
  clauseQuote?: string | null;   
  points: PointCitation[];
}

export interface PointCitation {
  pointNumber: string;
  quote: string;
}

export interface SimilarCase {
  id: number;
  title: string;
  description: string;
  analysis: string;
  answer: string;
  relevance: string;
  type: 'SCENARIO' | 'PRECEDENT';
  reference: string;
}

export interface AiAnswer {
  id: number;
  aiAnswerId: number;
  sessionId: number | null;

  /**
   * ID của QueryMessage USER đã hỏi câu này.
   * Backend trả về để frontend dùng khi regenerate.
   * Nếu null (answer cũ chưa có field này) frontend tự tìm từ messages list.
   */
  userMessageId?: number | null;

  explanation: string;
  similarCases: string | SimilarCase[];
  actionSteps: string;
  warningNote: string;
  expertComment?: string | null;
  aiAnswerStatus: string | null;
  warningSimilarCases?: string | null;
  ownerData?: boolean;
  createdAt: string;
  sessionInfo?: {
    id: number;
    title: string;
    status: 'OPEN' | 'CLOSED';
    complexityLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    detectedField: string;
    createdAt: string;
    closedAt: string | null;
  };
}

export interface AiAnswerFeedback {
  id?: number;
  userId: number;
  messageId: number;
  comment: string;
  rating: number;
  isLike: boolean;
}

export interface Expert {
  id: number;
  avatar: string;
  email: string;
  phone: string;
  fullName: string;
  dob: string;
  authProvider: 'LOCAL' | 'GOOGLE' | 'FACEBOOK';
  role: 'EXPERT';
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface Bookmark {
  id: number;
  userId: number;
  bookmarkType: 'LEGAL_DOCUMENT' | 'QUERY_SESSION' | 'LEGAL_SCENARIO';
  targetId: number;
  savedAt: string;
}

// ==================== Request Models ====================
export interface GetAllSessionsRequest {
  userId: number;
}

export interface GetMessagesRequest {
  userId: number;
  sessionId: number;
}

export interface GetAiAnswerByMessageIdRequest {
  messageId: number;
}

export interface GetCitationsByAnswerIdRequest {
  aiAnswerId: number;
}

export interface CreateSessionRequest {
  userId: number;
}

export interface DeleteSessionRequest {
  userId: number;
  sessionId: number;
}

export interface RenameSessionRequest {
  userId: number;
  sessionId: number;
  title: string;
}

export interface SearchSessionRequest {
  userId: number;
  title: string;
}

export interface CreateFeedbackRequest {
  userId: number;
  messageId: number;
  comment: string;
  rating: number;
  isLike: boolean;
}

export interface AiConsultingRequest {
  sessionId: number;
  question: string;
  userId?: number;
}

export interface ReGenerateRequest {
  /**
   * messageId = ID của QueryMessage USER (không phải AI message).
   * Backend tìm AI message ngay sau user message này để xóa & tạo lại.
   */
  messageId: number;

  /**
   * ID của AI message đang hiển thị trên UI (để reducer biết replace message nào).
   * Không gửi lên backend, chỉ dùng ở frontend.
   */
  originalAiMessageId?: number;
}

export interface CreateExpertReviewRequest {
  messageId: number;
  expertId: number;
  userId: number;
}

export interface GetRandomExpertRequest {
  messageId: number;
  userId: number;
}

export interface GetAllExpertsRequest {
  userId: number;
  userRole: 'EXPERT';
  userStatus: 'ACTIVE';
}

export interface SaveSessionRequest {
  userId: number;
  targetId: number;
  bookmarkType: 'LEGAL_DOCUMENT' | 'QUERY_SESSION' | 'LEGAL_SCENARIO';
}

// ==================== Response Models ====================
export interface ApiResponse<T> {
  status: 'SUCCESS' | 'ERROR';
  message: string;
  data: T;
}

// ==================== State Models ====================
export interface AiChatState {
  sessionsLoading: boolean;
  messagesLoading: boolean;
  deleteLoading: boolean;
  renameLoading: boolean;
  feedbackLoading: boolean;
  expertReviewLoading: boolean;
  expertsLoading: boolean;
  aiConsultingLoading: boolean;
  reGenerateLoading: boolean;
  saveSessionLoading: boolean;
  answerLoadingIds: number[];

  error: string | null;

  chatSessions: ChatSession[];
  selectedSession: ChatSession | null;
  selectedBookmark: Bookmark | null;
  messages: ChatMessage[];
  answers: { [messageId: number]: AiAnswer };
  warningMessages: { [messageId: number]: boolean }; 
  warningOwnerDataMessages: { [messageId: number]: boolean }; 
  warningSessions: { [sessionId: number]: boolean };
  citations: { [aiAnswerId: number]: Citation[] };
  bookmarks: Bookmark[];

  messageFeedbacks: { [messageId: number]: boolean | null };

  showExpertReviewModal: boolean;
  currentReviewMessage: ChatMessage | null;
  expertReviewMode: 'random' | 'select' | null;
  experts: Expert[];
  selectedExpert: Expert | null;

  showSimilarCasesModal: boolean;
  selectedSimilarCase: SimilarCase | null;

  isFullscreen: boolean;
}