import { createRoot } from "react-dom/client";
import { Widget } from "./Widget";
import type { WidgetConfig } from "./types";
import "./styles/widget.css";

function init(config: WidgetConfig) {
  const container = document.createElement("div");
  container.id = "rdy-chat-root";
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(<Widget config={config} />);

  return {
    destroy() {
      root.unmount();
      container.remove();
    },
  };
}

// Expose globally for IIFE embed build
if (typeof window !== "undefined") {
  (window as unknown as Record<string, unknown>).RdyChat = { init };
}

// Auto-init: in dev use localhost, in production use same origin
const apiUrl = import.meta.env.DEV
  ? "http://localhost:3001"
  : window.location.origin;

init({ apiUrl });

export { init };
export type { WidgetConfig };
