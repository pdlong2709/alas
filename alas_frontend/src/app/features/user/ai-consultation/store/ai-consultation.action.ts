import { createAction, props } from '@ngrx/store';
import {
  ChatSession,
  ChatMessage,
  AiAnswer,
  AiAnswerFeedback,
  GetAllSessionsRequest,
  GetMessagesRequest,
  CreateSessionRequest,
  DeleteSessionRequest,
  RenameSessionRequest,
  SearchSessionRequest,
  CreateFeedbackRequest,
  AiConsultingRequest,
  ReGenerateRequest,
  Expert,
  Bookmark,
  SaveSessionRequest,
  SimilarCase,
  Citation,
} from '@features/models/ai-consultation.model';

// ==================== Get All Sessions ====================
export const getAllSessions = createAction(
  '[AI Chat] Get All Sessions',
  props<{ payload: GetAllSessionsRequest }>(),
);
export const getAllSessionsSuccess = createAction(
  '[AI Chat] Get All Sessions Success',
  props<{ sessions: ChatSession[] }>(),
);
export const getAllSessionsFailure = createAction(
  '[AI Chat] Get All Sessions Failure',
  props<{ error: string }>(),
);

// ==================== Get Messages By Session ====================
export const getMessagesBySession = createAction(
  '[AI Chat] Get Messages By Session',
  props<{ payload: GetMessagesRequest }>(),
);
export const getMessagesBySessionSuccess = createAction(
  '[AI Chat] Get Messages By Session Success',
  props<{ messages: ChatMessage[] }>(),
);
export const getMessagesBySessionFailure = createAction(
  '[AI Chat] Get Messages By Session Failure',
  props<{ error: string }>(),
);

// ==================== Get AiAnswer By MessageId ====================
export const getAiAnswerByMessageId = createAction(
  '[AI Chat] Get AiAnswer By MessageId',
  props<{ messageId: number }>(),
);
export const getAiAnswerByMessageIdSuccess = createAction(
  '[AI Chat] Get AiAnswer By MessageId Success',
  props<{ messageId: number; answer: AiAnswer }>(),
);
export const getAiAnswerByMessageIdFailure = createAction(
  '[AI Chat] Get AiAnswer By MessageId Failure',
  props<{ messageId: number; error: string }>(),
);

// ==================== Get Citations By AnswerId ====================
export const getCitationsByAnswerId = createAction(
  '[AI Chat] Get Citations By AnswerId',
  props<{ aiAnswerId: number }>(),
);
export const getCitationsByAnswerIdSuccess = createAction(
  '[AI Chat] Get Citations By AnswerId Success',
  props<{ aiAnswerId: number; citations: Citation[] }>(),
);
export const getCitationsByAnswerIdFailure = createAction(
  '[AI Chat] Get Citations By AnswerId Failure',
  props<{ aiAnswerId: number; error: string }>(),
);

// ==================== Create New Session ====================
export const createNewSession = createAction(
  '[AI Chat] Create New Session',
  props<{ payload: CreateSessionRequest }>(),
);
export const createNewSessionSuccess = createAction(
  '[AI Chat] Create New Session Success',
  props<{ session: ChatSession }>(),
);
export const createNewSessionFailure = createAction(
  '[AI Chat] Create New Session Failure',
  props<{ error: string }>(),
);

// ==================== Delete Session ====================
export const deleteSession = createAction(
  '[AI Chat] Delete Session',
  props<{ payload: DeleteSessionRequest }>(),
);
export const deleteSessionSuccess = createAction(
  '[AI Chat] Delete Session Success',
  props<{ sessionId: number }>(),
);
export const deleteSessionFailure = createAction(
  '[AI Chat] Delete Session Failure',
  props<{ error: string }>(),
);

// ==================== Rename Session ====================
export const renameSession = createAction(
  '[AI Chat] Rename Session',
  props<{ payload: RenameSessionRequest }>(),
);
export const renameSessionSuccess = createAction(
  '[AI Chat] Rename Session Success',
  props<{ session: ChatSession }>(),
);
export const renameSessionFailure = createAction(
  '[AI Chat] Rename Session Failure',
  props<{ error: string }>(),
);

// ==================== Search Sessions ====================
export const searchSessions = createAction(
  '[AI Chat] Search Sessions',
  props<{ payload: SearchSessionRequest }>(),
);
export const searchSessionsSuccess = createAction(
  '[AI Chat] Search Sessions Success',
  props<{ sessions: ChatSession[] }>(),
);
export const searchSessionsFailure = createAction(
  '[AI Chat] Search Sessions Failure',
  props<{ error: string }>(),
);

// ==================== Create Feedback ====================
export const createFeedback = createAction(
  '[AI Chat] Create Feedback',
  props<{ payload: CreateFeedbackRequest }>(),
);
export const createFeedbackSuccess = createAction(
  '[AI Chat] Create Feedback Success',
  props<{ feedback: AiAnswerFeedback; messageId: number; isLike: boolean }>(),
);
export const createFeedbackFailure = createAction(
  '[AI Chat] Create Feedback Failure',
  props<{ error: string }>(),
);

// ==================== Delete Feedback ====================
export const deleteFeedback = createAction(
  '[AI Chat] Delete Feedback',
  props<{ messageId: number }>(),
);
export const deleteFeedbackSuccess = createAction(
  '[AI Chat] Delete Feedback Success',
  props<{ messageId: number }>(),
);
export const deleteFeedbackFailure = createAction(
  '[AI Chat] Delete Feedback Failure',
  props<{ error: string }>(),
);

// ==================== AI Consulting ====================
export const aiConsulting = createAction(
  '[AI Chat] AI Consulting',
  props<{ payload: AiConsultingRequest }>(),
);
export const aiConsultingSuccess = createAction(
  '[AI Chat] AI Consulting Success',
  props<{ answer: AiAnswer }>(),
);
export const aiConsultingFailure = createAction(
  '[AI Chat] AI Consulting Failure',
  props<{ error: string }>(),
);

// ==================== Check Status rồi mới Regenerate ====================
export const checkAndRegenerate = createAction(
  '[AI Chat] Check And Regenerate',
  props<{ aiMessageId: number }>(),
);

export const checkAndRegenerateBlocked = createAction(
  '[AI Chat] Check And Regenerate Blocked',
  props<{ reason: string }>(),
);

// ==================== Re-generate Answer ====================
export const reGenerateAnswer = createAction(
  '[AI Chat] Re-generate Answer',
  props<{
    payload: ReGenerateRequest;
    /** ID của AI ChatMessage trên UI — để reducer replace đúng message. */
    originalAiMessageId: number;
  }>(),
);
export const reGenerateAnswerSuccess = createAction(
  '[AI Chat] Re-generate Answer Success',
  props<{
    answer: AiAnswer;
    /** ID của AI message cũ cần replace trong messages list. */
    originalAiMessageId: number;
  }>(),
);
export const reGenerateAnswerFailure = createAction(
  '[AI Chat] Re-generate Answer Failure',
  props<{ error: string }>(),
);

// ==================== Message Actions ====================
export const addUserMessage = createAction(
  '[AI Chat] Add User Message',
  props<{ content: string }>(),
);
export const addAiMessage = createAction(
  '[AI Chat] Add AI Message',
  props<{ message: ChatMessage }>(),
);
export const updateAiMessage = createAction(
  '[AI Chat] Update AI Message',
  props<{ messageId: number; content: string; createdAt: string }>(),
);

// ==================== Session UI Actions ====================
export const setSelectedSession = createAction(
  '[AI Chat] Set Selected Session',
  props<{ session: ChatSession }>(),
);
export const updateSessionInfo = createAction(
  '[AI Chat] Update Session Info',
  props<{ session: ChatSession }>(),
);
export const resetSelectedSession = createAction(
  '[AI Chat] Reset Selected Session',
);
export const resetMessages = createAction('[AI Chat] Reset Messages');

// ==================== Feedback Local State ====================
export const setMessageFeedback = createAction(
  '[AI Chat] Set Message Feedback',
  props<{ messageId: number; isLike: boolean | null }>(),
);

// ==================== Expert Review Actions ====================
export const openExpertReviewModal = createAction(
  '[AI Chat] Open Expert Review Modal',
  props<{ message: ChatMessage }>(),
);
export const closeExpertReviewModal = createAction(
  '[AI Chat] Close Expert Review Modal',
);
export const setExpertReviewMode = createAction(
  '[AI Chat] Set Expert Review Mode',
  props<{ mode: 'random' | 'select' | null }>(),
);
export const getRandomExpert = createAction(
  '[AI Chat] Get Random Expert',
  props<{ payload: { messageId: number } }>(),
);
export const getRandomExpertSuccess = createAction(
  '[AI Chat] Get Random Expert Success',
  props<{ expert: Expert }>(),
);
export const getRandomExpertFailure = createAction(
  '[AI Chat] Get Random Expert Failure',
  props<{ error: string }>(),
);
export const getAllExperts = createAction(
  '[AI Chat] Get All Experts',
  props<{ payload: { userRole: 'EXPERT'; userStatus: 'ACTIVE' } }>(),
);
export const getAllExpertsSuccess = createAction(
  '[AI Chat] Get All Experts Success',
  props<{ experts: Expert[] }>(),
);
export const getAllExpertsFailure = createAction(
  '[AI Chat] Get All Experts Failure',
  props<{ error: string }>(),
);
export const setSelectedExpert = createAction(
  '[AI Chat] Set Selected Expert',
  props<{ expert: Expert | null }>(),
);
export const createExpertReview = createAction(
  '[AI Chat] Create Expert Review',
  props<{ payload: { messageId: number; expertId: number } }>(),
);
export const createExpertReviewSuccess = createAction(
  '[AI Chat] Create Expert Review Success',
);
export const createExpertReviewFailure = createAction(
  '[AI Chat] Create Expert Review Failure',
  props<{ error: string }>(),
);

// ==================== Save Session ====================
export const saveSession = createAction(
  '[AI Chat] Save Session',
  props<{ payload: SaveSessionRequest }>(),
);
export const saveSessionSuccess = createAction(
  '[AI Chat] Save Session Success',
  props<{ bookmark: Bookmark }>(),
);
export const saveSessionFailure = createAction(
  '[AI Chat] Save Session Failure',
  props<{ error: string }>(),
);

// ==================== UI Actions ====================
export const toggleFullscreen = createAction('[AI Chat] Toggle Fullscreen');
export const setFullscreen = createAction(
  '[AI Chat] Set Fullscreen',
  props<{ isFullscreen: boolean }>(),
);

// ==================== Similar Cases Modal ====================
export const openSimilarCasesModal = createAction(
  '[AI Chat] Open Similar Cases Modal',
  props<{ similarCase: SimilarCase }>(),
);
export const closeSimilarCasesModal = createAction(
  '[AI Chat] Close Similar Cases Modal',
);