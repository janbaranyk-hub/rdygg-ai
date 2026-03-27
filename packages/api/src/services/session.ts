import { v4 as uuidv4 } from "uuid";
import type { Content } from "./gemini-client.js";
import type { Session } from "../types/index.js";
import { config } from "../config.js";

const MAX_HISTORY_ENTRIES = 40;

class SessionStore {
  private sessions = new Map<string, Session>();
  private cleanupTimer: ReturnType<typeof setInterval>;

  constructor() {
    this.cleanupTimer = setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  create(): Session {
    const session: Session = {
      id: uuidv4(),
      history: [],
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    };
    this.sessions.set(session.id, session);
    return session;
  }

  get(id: string): Session | undefined {
    const session = this.sessions.get(id);
    if (session) {
      session.lastActiveAt = Date.now();
    }
    return session;
  }

  setHistory(sessionId: string, history: Content[]): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    if (history.length > MAX_HISTORY_ENTRIES) {
      session.history = history.slice(-MAX_HISTORY_ENTRIES);
    } else {
      session.history = history;
    }
    session.lastActiveAt = Date.now();
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [id, session] of this.sessions) {
      if (now - session.lastActiveAt > config.SESSION_TTL_MS) {
        this.sessions.delete(id);
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupTimer);
    this.sessions.clear();
  }
}

export const sessionStore = new SessionStore();
