import type { Content } from "../services/gemini-client.js";

export interface Session {
  id: string;
  history: Content[];
  createdAt: number;
  lastActiveAt: number;
}
