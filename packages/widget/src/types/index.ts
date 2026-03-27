export interface WidgetConfig {
  apiUrl: string;
  position?: "bottom-right" | "bottom-left";
  theme?: "dark" | "light";
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  toolStatus?: string;
}

export interface ChatState {
  messages: Message[];
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  sessionId: string | null;
}
