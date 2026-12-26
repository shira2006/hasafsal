import { useEffect, useState } from "react";

/** setTimeout cannot wait longer than ~24 days (it fires at once): wait in steps of at most an hour. */
const MAX_WAIT_MS = 60 * 60 * 1000;

/**
 * The current time in milliseconds, refreshed when `changeAt` (a time in ms, or null for "nothing is coming")
 * has passed. So a screen that depends on a deadline re-renders at the deadline, without polling.
 */
export function useNow(changeAt: number | null): number {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (changeAt === null || changeAt <= now) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(changeAt - now + 50, MAX_WAIT_MS));
    return () => clearTimeout(timer);
  }, [changeAt, now]);

  return now;
}
