import { useMemo } from "react";
import type { Bench } from "../../types";
import { useNow } from "../common/useNow";

const expiryTime = (bench: Pick<Bench, "expires_at">) => (bench.expires_at ? Date.parse(bench.expires_at) : Number.POSITIVE_INFINITY);

/**
 * The benches that are still valid, and it removes each one by itself the moment it expires (the database stops
 * returning expired benches, but a map that stays open would keep showing them until the next load).
 */
export function useUnexpiredBenches(benches: Bench[]): Bench[] {
  const nextExpiry = useMemo(() => {
    const now = Date.now();
    const upcoming = benches.map(expiryTime).filter((time) => time > now && Number.isFinite(time));
    return upcoming.length > 0 ? Math.min(...upcoming) : null;
  }, [benches]);

  const now = useNow(nextExpiry);
  return benches.filter((bench) => expiryTime(bench) > now);
}

/** True once this bench has expired (turns true by itself while its panel is open). */
export function useIsExpired(bench: Bench | null): boolean {
  const expiry = bench ? expiryTime(bench) : null;
  const now = useNow(expiry !== null && Number.isFinite(expiry) ? expiry : null);
  return expiry !== null && expiry <= now;
}
