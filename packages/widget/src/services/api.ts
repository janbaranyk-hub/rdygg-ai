export interface StreamCallbacks {
  onSessionId: (id: string) => void;
  onTextDelta: (text: string) => void;
  onToolStart: (tool: string) => void;
  onToolDone: (tool: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export function streamChat(
  apiUrl: string,
  sessionId: string | null,
  message: string,
  callbacks: StreamCallbacks,
): AbortController {
  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        callbacks.onError(
          (body as { error?: string }).error || `Server error (${res.status})`,
        );
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        callbacks.onError("No response stream");
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          try {
            const event = JSON.parse(raw) as {
              type: string;
              [key: string]: unknown;
            };

            switch (event.type) {
              case "session":
                callbacks.onSessionId(event.sessionId as string);
                break;
              case "text_delta":
                callbacks.onTextDelta(event.text as string);
                break;
              case "tool_start":
                callbacks.onToolStart(event.tool as string);
                break;
              case "tool_done":
                callbacks.onToolDone(event.tool as string);
                break;
              case "done":
                callbacks.onDone();
                break;
              case "error":
                callbacks.onError(event.message as string);
                break;
            }
          } catch {
            // skip malformed SSE line
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      callbacks.onError("Connection failed. Please try again.");
    }
  })();

  return controller;
}
