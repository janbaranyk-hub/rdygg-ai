import type { Request, Response, NextFunction } from "express";
import { config } from "../config.js";

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const store = new Map<string, RateLimitEntry>();

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now - entry.windowStart > config.RATE_LIMIT_WINDOW_MS * 2) {
      store.delete(key);
    }
  }
}, 5 * 60 * 1000);

export function rateLimiter(req: Request, res: Response, next: NextFunction): void {
  const key =
    (req.body as { sessionId?: string })?.sessionId ||
    req.ip ||
    "unknown";

  const now = Date.now();
  let entry = store.get(key);

  if (!entry || now - entry.windowStart > config.RATE_LIMIT_WINDOW_MS) {
    entry = { count: 0, windowStart: now };
    store.set(key, entry);
  }

  entry.count++;

  if (entry.count > config.RATE_LIMIT_MAX_REQUESTS) {
    const retryAfter = Math.ceil(
      (entry.windowStart + config.RATE_LIMIT_WINDOW_MS - now) / 1000,
    );
    res.set("Retry-After", String(retryAfter));
    res.status(429).json({
      error: "Too many requests. Please slow down.",
      retryAfter,
    });
    return;
  }

  next();
}
