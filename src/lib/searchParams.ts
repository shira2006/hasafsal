/** Commas stay readable in our URLs (`at=32.08,34.78,17`): URLSearchParams would write them as %2C. */
const encode = (text: string) => encodeURIComponent(text).replace(/%2C/gi, ",");

/**
 * A search string (no leading "?", react-router adds it) with `changes` applied: a value sets that parameter, null
 * removes it. Everything else is kept. Changed parameters are written last, in the order given.
 * Every writer of the URL (the map's view, the new bench's pin) goes through this one function,
 * so none of them can erase another's parameters.
 */
export function mergeSearch(search: string, changes: Record<string, string | null>): string {
  const params = new URLSearchParams(search);
  for (const key of Object.keys(changes)) params.delete(key);
  const pairs = [...params].map(([key, value]) => [key, value] as const);
  for (const [key, value] of Object.entries(changes)) if (value !== null) pairs.push([key, value]);
  return pairs.map(([key, value]) => `${encode(key)}=${encode(value)}`).join("&");
}
