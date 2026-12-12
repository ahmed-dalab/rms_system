/** Orders created before configurable VAT always used 5%. */
export const LEGACY_VAT_BPS = 500;

export function vatLabel(vatBps: number): string {
  return `${vatBps / 100}%`;
}

/** One basis point is 0.01 percentage points. Reject, rather than round, extra precision. */
export function parseVatPercent(value: string): number | null {
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(value)) return null;
  const bps = Math.round(Number(value) * 100);
  return bps <= 10_000 ? bps : null;
}
