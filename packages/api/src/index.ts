import express from "express";
import { config } from "./config.js";
import { corsMiddleware } from "./middleware/cors.js";
import { rateLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { chatRouter } from "./routes/chat.js";
import { sessionStore } from "./services/session.js";

const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(rateLimiter);
app.use(chatRouter);
app.use(errorHandler);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const server = app.listen(config.PORT, () => {
  console.log(`[rdy-chat-api] listening on port ${config.PORT}`);
});

// Graceful shutdown
function shutdown() {
  console.log("[rdy-chat-api] shutting down...");
  sessionStore.destroy();
  server.close(() => process.exit(0));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
