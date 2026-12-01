/** Trim and strip one pair of surrounding quotes (common when pasting into Vercel). */
export function sanitizeEnvValue(raw: string | undefined): string | undefined {
  if (raw == null) {
    return undefined;
  }
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  return value;
}

export function sanitizePrivateKey(raw: string | undefined): string | undefined {
  const value = sanitizeEnvValue(raw);
  if (!value) {
    return undefined;
  }
  return value.replace(/\\n/g, "\n");
}
