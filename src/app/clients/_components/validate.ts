// Small helpers that check form input on the server before it is saved.
// The database has its own limits too, so bad data can't slip in either way.

export function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

// Accepts "example.com" and turns it into "https://example.com".
export function normalizeUrl(value: string): string | null {
  if (!value) return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isHexColor = (value: string) => /^#[0-9A-Fa-f]{6}$/.test(value);

// Empty strings are stored as "no value" (null) in the database.
export const orNull = (value: string) => (value === "" ? null : value);
