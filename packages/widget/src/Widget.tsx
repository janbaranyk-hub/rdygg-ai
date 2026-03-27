import { useState, useCallback } from "react";
import type { WidgetConfig } from "./types";
import { useChat } from "./hooks/useChat";
import { ChatBubble } from "./components/ChatBubble";
import { ChatPanel } from "./components/ChatPanel";

interface Props {
  config: WidgetConfig;
}

export function Widget({ config }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const position = config.position || "bottom-right";
  const { messages, isLoading, error, sendMessage, clearChat } = useChat(
    config.apiUrl,
  );
  const [dismissedError, setDismissedError] = useState(false);

  const handleOpen = useCallback(() => setIsOpen(true), []);
  const handleClose = useCallback(() => setIsOpen(false), []);
  const handleDismissError = useCallback(() => setDismissedError(true), []);

  const handleSend = useCallback(
    (text: string) => {
      setDismissedError(false);
      sendMessage(text);
    },
    [sendMessage],
  );

  return (
    <div className="rdy-chat-widget">
      <ChatBubble onClick={handleOpen} isOpen={isOpen} position={position} />

      {isOpen && (
        <ChatPanel
          messages={messages}
          isLoading={isLoading}
          error={dismissedError ? null : error}
          onSend={handleSend}
          onClose={handleClose}
          onClear={clearChat}
          onDismissError={handleDismissError}
          position={position}
        />
      )}
    </div>
  );
}
