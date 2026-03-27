import { config } from "../config.js";

interface Part {
  text?: string;
  functionCall?: { name: string; args: Record<string, unknown> };
  functionResponse?: { name: string; response: unknown };
}

interface Content {
  role: "user" | "model";
  parts: Part[];
}

interface GeminiResponse {
  candidates?: Array<{
    content: Content;
    finishReason: string;
  }>;
}

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const MAX_RETRIES = 2;

export type { Part, Content };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeHistory(history: Content[]): Content[] {
  const cleaned: Content[] = [];
  for (const turn of history) {
    // Don't allow consecutive same-role turns — merge them
    const prev = cleaned[cleaned.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts = [...prev.parts, ...turn.parts];
      continue;
    }
    // Model turns with functionCalls should only have functionCall parts
    if (turn.role === "model") {
      const hasFc = turn.parts.some((p) => p.functionCall);
      if (hasFc) {
        cleaned.push({ ...turn, parts: turn.parts.filter((p) => p.functionCall) });
        continue;
      }
    }
    cleaned.push(turn);
  }
  return cleaned;
}

export async function callGemini(
  history: Content[],
  systemInstruction: string,
  tools: unknown[],
): Promise<{ parts: Part[]; updatedHistory: Content[] }> {
  const url = `${BASE_URL}/models/${config.GEMINI_MODEL}:generateContent?key=${config.GEMINI_API_KEY}`;

  const body = {
    contents: sanitizeHistory(history),
    systemInstruction: { parts: [{ text: systemInstruction }] },
    tools: [{ functionDeclarations: tools }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 4096,
    },
  };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.status === 429) {
      lastError = new Error("Rate limited by Gemini API. Please wait a moment and try again.");
      // Free tier: 5 req/min. Wait long enough for quota to refresh.
      const waitMs = Math.min(1000 * 2 ** attempt, 3000);
      console.log(`[gemini] 429 rate limited, waiting ${waitMs}ms (attempt ${attempt + 1}/${MAX_RETRIES + 1})`);
      await sleep(waitMs);
      continue;
    }

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Gemini API error ${res.status}: ${text}`);
    }

    const data = (await res.json()) as GeminiResponse;
    const candidate = data.candidates?.[0];

    if (!candidate?.content?.parts) {
      throw new Error("No response from Gemini");
    }

    const responseParts = candidate.content.parts;

    const updatedHistory = [
      ...history,
      { role: "model" as const, parts: responseParts },
    ];

    return { parts: responseParts, updatedHistory };
  }

  throw lastError || new Error("Max retries exceeded");
}
