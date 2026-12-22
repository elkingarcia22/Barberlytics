export type {
  ChatBackend,
  ChatAction,
  ChatCard,
  ChatLink,
  ChatMessage,
  ChatMessageStatus,
  ChatQuestion,
  ChatQuestionChoice,
  ChatReply,
  ChatRole,
  ChatSource,
  ChatState,
  Conversation,
} from "./types";
export { CHAT_MULTIPLE_SEPARATOR, CHAT_QUANTITY_MARK, splitMultipleAnswer, splitQuantity, withQuantity } from "./question";
export { createChatStore, type ChatPersistence, type ChatStore, type ChatStoreOptions } from "./store";
export { createDemoBackend, type DemoBackendOptions } from "./demoBackend";
export { browserVoice, createRecognizer, isSpeechRecognitionSupported, isSpeechSynthesisSupported, loadVoices, speak } from "./speech";
export { pickVoice, toSpeech, type VoiceLike } from "./spokenText";
export type { Recognizer, RecognizerOptions, SpeakOptions, VoiceEngine, VoiceGender } from "./voiceTypes";
export { createVoiceSession, type VoiceSession, type VoiceSessionConfig, type VoiceSessionState, type VoiceStatus } from "./voiceSession";
export { createChatActions, type ChatActions, type ChatFeedbackPayload } from "./actions";
export { groupConversations, type ConversationGroup, type ConversationGroupKey } from "./history";
export { agentFocus, withAgentFocus, type AgentFocus } from "./agentFocus";
