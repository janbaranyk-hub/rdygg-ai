import { useState, useCallback, useRef } from "react";
import { streamChat } from "../services/api";
import type { Message } from "../types";

const SESSION_KEY = "rdy-chat-session";

let msgCounter = 0;
function nextId(): string {
  return `msg-${Date.now()}-${++msgCounter}`;
}

const TOOL_LABELS: Record<string, string> = {
  search_entity: "Searching...",
  get_player: "Fetching player stats...",
  get_team: "Fetching team info...",
  get_match: "Fetching match details...",
  search_matches: "Searching matches...",
  get_head_to_head: "Looking up head-to-head...",
  get_tournament: "Fetching tournament info...",
  search_tournaments: "Searching tournaments...",
  get_cs2_map_meta: "Loading CS2 map meta...",
  get_cs2_team_maps: "Loading team map stats...",
  get_hero_meta: "Loading hero meta...",
};

export function useChat(apiUrl: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionIdRef = useRef<string | null>(
    typeof localStorage !== "undefined"
      ? localStorage.getItem(SESSION_KEY)
      : null,
  );
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setError(null);

      // Add user message
      const userMsg: Message = {
        id: nextId(),
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };

      // Add placeholder assistant message
      const assistantId = nextId();
      const assistantMsg: Message = {
        id: assistantId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      const controller = streamChat(apiUrl, sessionIdRef.current, trimmed, {
        onSessionId(id) {
          sessionIdRef.current = id;
          try {
            localStorage.setItem(SESSION_KEY, id);
          } catch {
            // localStorage not available
          }
        },

        onTextDelta(delta) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content + delta, toolStatus: undefined }
                : m,
            ),
          );
        },

        onToolStart(tool) {
          const label = TOOL_LABELS[tool] || "Looking up data...";
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, toolStatus: label } : m,
            ),
          );
        },

        onToolDone() {
          // Don't clear toolStatus immediately — keep it visible until
          // the next tool starts (onToolStart replaces it), text arrives
          // (onTextDelta clears it), or the stream ends (onDone clears it).
        },

        onDone() {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, isStreaming: false, toolStatus: undefined }
                : m,
            ),
          );
          setIsLoading(false);
        },

        onError(message) {
          setError(message);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    isStreaming: false,
                    toolStatus: undefined,
                    content:
                      m.content ||
                      "Sorry, something went wrong. Please try again.",
                  }
                : m,
            ),
          );
          setIsLoading(false);
        },
      });

      abortRef.current = controller;
    },
    [apiUrl, isLoading],
  );

  const clearChat = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setIsLoading(false);
    sessionIdRef.current = null;
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { messages, isLoading, error, sendMessage, clearChat };
}
