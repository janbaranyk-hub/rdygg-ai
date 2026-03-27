import { sessionStore } from "./session.js";
import { toolDefinitions } from "../tools/definitions.js";
import { executeTool } from "../tools/handlers.js";
import { getSystemPrompt } from "../prompts/system.js";
import { callGemini, type Content, type Part } from "./gemini-client.js";

const MAX_TOOL_ROUNDS = 8;

export interface SSEEvent {
  type:
    | "session"
    | "text_delta"
    | "tool_start"
    | "tool_done"
    | "done"
    | "error";
  [key: string]: unknown;
}

export async function streamChat(
  sessionId: string | undefined,
  userMessage: string,
  onEvent: (event: SSEEvent) => void,
): Promise<void> {
  let session = sessionId ? sessionStore.get(sessionId) : undefined;
  if (!session) {
    session = sessionStore.create();
    onEvent({ type: "session", sessionId: session.id });
  }

  const systemPrompt = getSystemPrompt();

  const history: Content[] = [
    ...session.history,
    { role: "user", parts: [{ text: userMessage }] },
  ];

  let currentHistory = history;
  let toolRounds = 0;

  while (toolRounds <= MAX_TOOL_ROUNDS) {
    let parts: Part[];
    try {
      const result = await callGemini(
        currentHistory,
        systemPrompt,
        toolDefinitions,
      );
      parts = result.parts;
      currentHistory = result.updatedHistory;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[gemini] error:", msg);
      onEvent({ type: "error", message: msg });
      onEvent({ type: "done" });
      return;
    }

    const functionCalls: Array<{
      name: string;
      args: Record<string, unknown>;
    }> = [];

    for (const part of parts) {
      if (part.text) {
        const text = part.text;
        const chunkSize = 40;
        for (let i = 0; i < text.length; i += chunkSize) {
          onEvent({ type: "text_delta", text: text.slice(i, i + chunkSize) });
        }
      }
      if (part.functionCall) {
        functionCalls.push({
          name: part.functionCall.name,
          args: part.functionCall.args || {},
        });
      }
    }

    if (functionCalls.length === 0) {
      sessionStore.setHistory(session.id, currentHistory);
      onEvent({ type: "done" });
      return;
    }

    // Gemini requires model turns with functionCalls to contain ONLY
    // functionCall parts. Strip text parts from the model turn in history
    // so subsequent API calls don't get a 400 error.
    const lastIdx = currentHistory.length - 1;
    const lastTurn = currentHistory[lastIdx];
    const fcPartsOnly = lastTurn.parts.filter((p) => p.functionCall);
    if (fcPartsOnly.length < lastTurn.parts.length) {
      currentHistory = [
        ...currentHistory.slice(0, lastIdx),
        { ...lastTurn, parts: fcPartsOnly },
      ];
    }

    toolRounds++;
    const responseParts: Part[] = [];

    for (const fc of functionCalls) {
      onEvent({ type: "tool_start", tool: fc.name });
      const resultStr = await executeTool(fc.name, fc.args);
      let responseData: unknown;
      try {
        responseData = JSON.parse(resultStr);
      } catch {
        responseData = { result: resultStr };
      }
      responseParts.push({
        functionResponse: {
          name: fc.name,
          response: responseData,
        },
      });
      onEvent({ type: "tool_done", tool: fc.name });
    }

    currentHistory = [
      ...currentHistory,
      { role: "user", parts: responseParts },
    ];
  }

  // Don't save history that ends with user(functionResponse) — it would
  // produce two consecutive user turns on the next request.
  // Save up to the last valid model turn instead.
  let lastModelIdx = -1;
  for (let i = currentHistory.length - 1; i >= 0; i--) {
    if (currentHistory[i].role === "model") { lastModelIdx = i; break; }
  }
  if (lastModelIdx >= 0) {
    sessionStore.setHistory(session.id, currentHistory.slice(0, lastModelIdx + 1));
  }
  onEvent({
    type: "error",
    message:
      "I needed too many data lookups for this question. Could you try a more specific query?",
  });
  onEvent({ type: "done" });
}
