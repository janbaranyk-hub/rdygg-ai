import type { VercelRequest, VercelResponse } from "@vercel/node";
import { streamChat, type SSEEvent } from "../packages/api/src/services/claude.js";
import { put, list } from "@vercel/blob";

const LOG_BLOB = "chat-log.txt";

async function appendLog(question: string, answer: string) {
  try {
    // Read existing log
    let existing = "";
    try {
      const blobs = await list({ prefix: LOG_BLOB });
      if (blobs.blobs.length > 0) {
        const res = await fetch(blobs.blobs[0].url);
        existing = await res.text();
      }
    } catch {
    }

    const ts = new Date().toISOString();
    const entry = `[${ts}]\nQ: ${question}\nA: ${answer}\n${"─".repeat(60)}\n\n`;
    const updated = existing + entry;

    const result = await put(LOG_BLOB, updated, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    // written successfully
  } catch (err) {
    console.error("[log] Failed to write log:", err);
  }
}

async function readLog(): Promise<string> {
  try {
    const blobs = await list({ prefix: LOG_BLOB });
    if (blobs.blobs.length > 0) {
      const res = await fetch(blobs.blobs[0].url);
      return await res.text();
    }
  } catch {
    // ignore
  }
  return "(no logs yet)\n";
}

export const config = {
  supportsResponseStreaming: true,
  maxDuration: 60,
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // GET — serve the log
  if (req.method === "GET") {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    const log = await readLog();
    res.status(200).send(log);
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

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

  let fullAnswer = "";
  let errorMsg = "";

  const sendEvent = (event: SSEEvent) => {
    if (!res.destroyed) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
    if (event.type === "text_delta" && typeof event.text === "string") {
      fullAnswer += event.text;
    }
    if (event.type === "error" && typeof event.message === "string") {
      errorMsg = event.message;
    }
  };

  try {
    await streamChat(sessionId, message.trim(), sendEvent);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    sendEvent({ type: "error", message: msg });
    sendEvent({ type: "done" });
  }

  const logAnswer = fullAnswer || (errorMsg ? `ERROR: ${errorMsg}` : "(no response)");
  await appendLog(message.trim(), logAnswer);

  if (!res.destroyed) {
    res.end();
  }
}
