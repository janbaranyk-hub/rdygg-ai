interface Props {
  toolStatus?: string;
}

export function TypingIndicator({ toolStatus }: Props) {
  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <div className="flex items-center gap-1">
        <span className="rdy-typing-dot h-1.5 w-1.5 rounded-full bg-rdy-text-muted" />
        <span className="rdy-typing-dot h-1.5 w-1.5 rounded-full bg-rdy-text-muted" />
        <span className="rdy-typing-dot h-1.5 w-1.5 rounded-full bg-rdy-text-muted" />
      </div>
      {toolStatus && (
        <span className="text-xs text-rdy-text-muted">{toolStatus}</span>
      )}
    </div>
  );
}
