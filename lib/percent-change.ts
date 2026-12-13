/** Day-over-day percent change; `null` when comparison is not meaningful. */
export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0 && current === 0) {
    return null;
  }
  if (previous === 0) {
    return null;
  }
  return ((current - previous) / previous) * 100;
}