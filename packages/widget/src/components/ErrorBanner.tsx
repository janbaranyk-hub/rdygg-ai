interface Props {
  message: string;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <div className="mx-3 mt-2 flex items-center justify-between rounded-md bg-red-900/30 px-3 py-2 text-xs text-red-300">
      <span>{message}</span>
      <button
        onClick={onDismiss}
        className="ml-2 text-red-400 hover:text-red-200"
        aria-label="Dismiss error"
      >
        &times;
      </button>
    </div>
  );
}
