// Load .env file for local development only
try {
  const dotenv = await import("dotenv");
  const { fileURLToPath } = await import("url");
  const { dirname, resolve } = await import("path");
  const __dirname = dirname(fileURLToPath(import.meta.url));
  dotenv.config({ path: resolve(__dirname, "../.env") });
} catch {
  // In serverless (Vercel), dotenv may not be needed — env vars are injected
}

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  GEMINI_API_KEY: requireEnv("GEMINI_API_KEY"),
  PORT: parseInt(process.env.PORT || "3001", 10),
  RDY_GG_GRAPHQL_URL:
    process.env.RDY_GG_GRAPHQL_URL || "https://api.rdy.gg/graphql",
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(",") || ["*"],
  RATE_LIMIT_WINDOW_MS: parseInt(
    process.env.RATE_LIMIT_WINDOW_MS || "60000",
    10,
  ),
  RATE_LIMIT_MAX_REQUESTS: parseInt(
    process.env.RATE_LIMIT_MAX_REQUESTS || "20",
    10,
  ),
  SESSION_TTL_MS: parseInt(process.env.SESSION_TTL_MS || "1800000", 10),
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite-preview",
} as const;
