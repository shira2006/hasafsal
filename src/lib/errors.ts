const HEBREW_LETTERS = /[֐-׿]/;
const NETWORK_ERROR = /failed to fetch|networkerror|load failed|network request failed/i;
const HTTP_STATUS_CODE = /\(\d{3}\)/;

/**
 * Turns a technical error into a friendly Hebrew message. The original error is logged to the console (for developers).
 * A message that is already Hebrew (for example "לא ניתן לקרוא את התמונה") is shown as is, unless it has a status code.
 */
export function friendlyError(error: unknown, fallback = "משהו השתבש. נסו שוב"): string {
  console.error(error);
  const message = error instanceof Error ? error.message : (error as { message?: string })?.message ?? String(error);
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "נראה שאין חיבור לאינטרנט";
  if (NETWORK_ERROR.test(message)) return "לא הצלחנו להתחבר. בדקו את החיבור ונסו שוב";
  // Answers of the database functions (supabase/migrations/*_bench_rpc.sql)
  if (message === "rate_limited") return "יותר מדי פעולות ברצף. נסו שוב עוד קצת";
  if (message === "bench_gone") return "הספסל כבר לא כאן";
  if (HEBREW_LETTERS.test(message) && !HTTP_STATUS_CODE.test(message)) return message;
  return fallback;
}
