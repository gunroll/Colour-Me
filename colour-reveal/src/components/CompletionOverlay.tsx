interface CompletionOverlayProps {
  message: string;
  onShare: () => void;
  onPlayAgain: () => void;
  onCreateOwn: () => void;
  shareLabel?: string;
}

export default function CompletionOverlay({
  message,
  onShare,
  onPlayAgain,
  onCreateOwn,
  shareLabel = "SHARE RESULT",
}: CompletionOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-950/40 backdrop-blur-sm sm:items-center">
      <div className="animate-fadeUp w-full max-w-md rounded-t-3xl bg-white p-8 text-center shadow-2xl sm:rounded-3xl">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-neutral-400">
          YOU FOUND IT
        </p>
        <h2 className="mt-3 break-words font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          {message}
        </h2>
        <div className="mt-8 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onShare}
            className="rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium tracking-wide text-white transition hover:bg-neutral-800"
          >
            {shareLabel}
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="rounded-full border border-neutral-200 px-6 py-3 text-sm font-medium tracking-wide text-neutral-700 transition hover:bg-neutral-50"
          >
            PLAY AGAIN
          </button>
          <button
            type="button"
            onClick={onCreateOwn}
            className="px-6 py-2 text-sm font-medium tracking-wide text-neutral-400 transition hover:text-neutral-700"
          >
            CREATE A PUZZLE
          </button>
        </div>
      </div>
    </div>
  );
}
