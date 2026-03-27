import cors from "cors";
import { config } from "../config.js";

export const corsMiddleware = cors({
  origin: config.ALLOWED_ORIGINS.includes("*") ? true : config.ALLOWED_ORIGINS,
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
});
