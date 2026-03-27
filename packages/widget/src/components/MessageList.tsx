import { useRef } from "react";
import type { Message } from "../types";
import { MessageBubble } from "./MessageBubble";
import { useAutoScroll } from "../hooks/useAutoScroll";

interface Props {
  messages: Message[];
}

export function MessageList({ messages }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  useAutoScroll(containerRef, [messages]);

  return (
    <div
      ref={containerRef}
      className="rdy-scrollbar flex-1 overflow-y-auto px-4 py-4"
    >
      {messages.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center text-center text-rdy-text-muted">
          <svg
            className="mb-3 opacity-40"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <p className="text-sm font-medium">rdy.gg Assistant</p>
          <p className="mt-1 text-xs">
            Ask about CS2 & Dota 2 players, teams, matches, and tournaments.
          </p>
        </div>
      )}

      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
    </div>
  );
}
