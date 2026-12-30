"use client";

interface ErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export default function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  if (message === null) return null;

  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 py-1 pr-1 pl-4 text-sm text-red-700"
    >
      <p className="min-w-0 py-2 break-words">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="size-11 shrink-0 cursor-pointer rounded-lg text-xl hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-red-600"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
