export function toFormData(
  values: Record<string, unknown>,
  extra?: Record<string, string>,
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null) {
      form.set(key, "");
      continue;
    }
    form.set(key, typeof value === "boolean" ? (value ? "on" : "") : String(value));
  }
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      form.set(key, value);
    }
  }
  return form;
}