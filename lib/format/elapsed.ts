export function elapsedMinutesSince(since: string, nowMs: number): number {
  return Math.max(
    0,
    Math.floor((nowMs - new Date(since).getTime()) / 60_000),
  );
}

export function formatElapsedMinutes(minutes: number): string {
  if (minutes < 1) {
    return "Just now";
  }
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}