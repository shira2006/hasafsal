import type { Bench } from "../types";

const MINUTE_MS = 60_000;

/** "עכשיו", "לפני 5 דקות", "לפני שעתיים", "אתמול"... */
export function formatTimeAgo(since: string, now: number): string {
  const minutes = Math.floor((now - Date.parse(since)) / MINUTE_MS);
  if (minutes < 1) return "עכשיו"; // also when the phone's clock is a little behind the server's
  if (minutes === 1) return "לפני דקה";
  if (minutes < 60) return `לפני ${minutes} דקות`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "לפני שעה";
  if (hours === 2) return "לפני שעתיים";
  if (hours < 24) return `לפני ${hours} שעות`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "לפני יום" : days === 2 ? "לפני יומיים" : `לפני ${days} ימים`;
}

/** "פורסם לפני 5 דקות", or "עודכן לפני..." when someone was there and changed it. */
export const formatNoticeAge = (bench: Pick<Bench, "created_at" | "is_update">, now: number): string =>
  `${bench.is_update ? "עודכן" : "פורסם"} ${formatTimeAgo(bench.created_at, now)}`;
