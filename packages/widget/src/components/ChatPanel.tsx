import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { ErrorBanner } from "./ErrorBanner";
import type { Message } from "../types";

interface Props {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  onSend: (message: string) => void;
  onClose: () => void;
  onClear: () => void;
  onDismissError: () => void;
  position: "bottom-right" | "bottom-left";
}

export function ChatPanel({
  messages,
  isLoading,
  error,
  onSend,
  onClose,
  onClear,
  onDismissError,
  position,
}: Props) {
  const posClass =
    position === "bottom-left" ? "left-5" : "right-5";

  return (
    <div
      className={`rdy-panel-enter fixed bottom-24 ${posClass} z-[9999] flex h-[520px] w-[380px] flex-col overflow-hidden rounded-2xl border border-rdy-border bg-rdy-dark shadow-2xl max-[420px]:bottom-0 max-[420px]:left-0 max-[420px]:right-0 max-[420px]:h-full max-[420px]:w-full max-[420px]:rounded-none`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-rdy-border bg-rdy-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-400" />
          <span className="text-sm font-semibold text-rdy-text">
            rdy.gg Assistant
          </span>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              onClick={onClear}
              className="rounded p-1.5 text-rdy-text-muted transition-colors hover:bg-rdy-surface-light hover:text-rdy-text"
              aria-label="Clear chat"
              title="Clear chat"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded p-1.5 text-rdy-text-muted transition-colors hover:bg-rdy-surface-light hover:text-rdy-text"
            aria-label="Close chat"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Error */}
      {error && <ErrorBanner message={error} onDismiss={onDismissError} />}

      {/* Messages */}
      <MessageList messages={messages} />

      {/* Input */}
      <ChatInput onSend={onSend} disabled={isLoading} />
    </div>
  );
}
