"use client";

import { Clock } from "lucide-react";
import { useSyncExternalStore } from "react";

import {
  elapsedMinutesSince,
  formatElapsedMinutes,
} from "@/lib/format/elapsed";
import { cn } from "@/lib/utils";

const TICK_MS = 30_000;
const listeners = new Set<() => void>();
let now = 0;
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  now = Date.now();
  if (!timer) {
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, TICK_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

type ElapsedTimeProps = {
  since: string;
  warnAfterMinutes?: number;
  className?: string;
};

export function ElapsedTime({
  since,
  warnAfterMinutes,
  className,
}: ElapsedTimeProps) {
  const current = useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );

  if (current === null) {
    return <span className={cn("inline-block h-4 w-14", className)} aria-hidden />;
  }

  const minutes = elapsedMinutesSince(since, current);
  const late = warnAfterMinutes !== undefined && minutes >= warnAfterMinutes;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-sm font-medium tabular-nums",
        late ? "text-amber-700 dark:text-amber-300" : "text-muted-foreground",
        className,
      )}
      title={new Date(since).toLocaleString()}
    >
      <Clock className="size-3.5 shrink-0" aria-hidden />
      {formatElapsedMinutes(minutes)}
    </span>
  );
}

export function useElapsedMinutes(since: string): number | null {
  const current = useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );
  if (current === null) {
    return null;
  }
  return elapsedMinutesSince(since, current);
}