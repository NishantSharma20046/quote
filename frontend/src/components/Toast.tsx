"use client";

import { useEffect, useEffectEvent } from "react";

const TOAST_DURATION_MS = 4000;

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export default function Toast({ message, onDismiss }: ToastProps) {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (message === null) return;
    const timer = setTimeout(() => dismiss(), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-4 z-50 flex justify-center sm:bottom-6"
    >
      {message !== null && (
        <p className="max-w-full rounded-xl bg-[#1E8E5A] px-4 py-3 text-sm font-semibold break-words text-white shadow-lg">
          {message}
        </p>
      )}
    </div>
  );
}
