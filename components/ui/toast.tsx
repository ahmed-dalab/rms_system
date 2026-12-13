"use client";

import { useEffect } from "react";

import { cn } from "@/lib/utils";

type ToastProps = {
  message: string | null;
  onDismiss: () => void;
  durationMs?: number;
  className?: string;
};

export function Toast({
  message,
  onDismiss,
  durationMs = 3500,
  className,
}: ToastProps) {
  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-none fixed bottom-20 left-1/2 z-50 max-w-[min(100%,20rem)] -translate-x-1/2 rounded-lg bg-secondary px-4 py-3 text-center text-sm font-medium text-secondary-foreground shadow-lg lg:bottom-8",
        className,
      )}
    >
      {message}
    </div>
  );
}