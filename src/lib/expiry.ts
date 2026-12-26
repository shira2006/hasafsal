const timeOf = (date: Date) => date.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit", hour12: false });

/** Midnight at the start of a local day, as a number, to count calendar days between two dates. */
const dayNumber = (date: Date) => Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86_400_000);

/**
 * When a bench leaves the map, in words that fit after "עד": "היום ב-15:00", "מחר ב-03:00", "יום ראשון ב-03:00".
 * The time itself is decided by the database (see the bench_expiry migration); this only shows it.
 */
export function formatExpiry(expiresAt: string, now: Date = new Date()): string {
  const expiry = new Date(expiresAt);
  const days = dayNumber(expiry) - dayNumber(now);
  const time = timeOf(expiry);
  if (days <= 0) return `היום ב-${time}`;
  if (days === 1) return `מחר ב-${time}`;
  return `${expiry.toLocaleDateString("he-IL", { weekday: "long" })} ב-${time}`;
}

/** Has the bench already left the map? (A bench without an expiry time never expires.) */
export function isExpired(bench: { expires_at: string | null }, now: number = Date.now()): boolean {
  return bench.expires_at ? Date.parse(bench.expires_at) <= now : false;
}
