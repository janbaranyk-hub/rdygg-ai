import { Router } from "express";
import { streamChat, type SSEEvent } from "../services/claude.js";

export const chatRouter = Router();

chatRouter.post("/api/chat", async (req, res) => {
  const { sessionId, message } = req.body as {
    sessionId?: string;
    message?: string;
  };

  if (!message || typeof message !== "string" || message.trim().length === 0) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  if (message.length > 2000) {
    res.status(400).json({ error: "Message too long (max 2000 characters)" });
    return;
  }

  // SSE headers
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  const sendEvent = (event: SSEEvent) => {
    if (!res.destroyed) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
  };

  try {
    await streamChat(sessionId, message.trim(), sendEvent);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    sendEvent({ type: "error", message: msg });
    sendEvent({ type: "done" });
  }

  if (!res.destroyed) {
    res.end();
  }
});
