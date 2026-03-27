import { useState, useEffect } from "react";

interface Props {
  onClick: () => void;
  isOpen: boolean;
  position: "bottom-right" | "bottom-left";
}

export function ChatBubble({ onClick, isOpen, position }: Props) {
  const [shouldPulse, setShouldPulse] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShouldPulse(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  if (isOpen) return null;

  const posClass =
    position === "bottom-left" ? "left-5" : "right-5";

  return (
    <button
      onClick={onClick}
      className={`fixed bottom-5 ${posClass} z-[9999] flex h-14 w-14 items-center justify-center rounded-full bg-rdy-primary text-white shadow-lg transition-transform hover:scale-105 hover:bg-rdy-primary-hover focus:outline-none ${shouldPulse ? "rdy-bubble-pulse" : ""}`}
      aria-label="Open chat"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
