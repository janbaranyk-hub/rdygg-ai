import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const isSpa = mode === "spa";

  return {
    plugins: [react(), tailwindcss()],
    build: isSpa
      ? {
          // Regular SPA build for Vercel deployment
          outDir: "dist",
        }
      : {
          // IIFE library build for embedding on other sites
          lib: {
            entry: "src/main.tsx",
            name: "RdyChat",
            formats: ["iife"],
            fileName: () => "rdy-chat-widget.js",
          },
          cssCodeSplit: false,
        },
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
  };
});
