import type { UpdateMode } from "../types";

/**
 * The app's URLs, in one place. The app uses hash routing (the part after `#`), because the site is on
 * GitHub Pages, which only serves files: a path like /about would answer 404 on refresh, a hash never does.
 *
 *   #/                        the map
 *   #/b/<id>                  a bench (this is also the share link, so shared links keep working)
 *   #/b/<id>/update?mode=...  the update sheet of a bench
 *   #/add                     the add sheet
 *   #/about                   the About page
 *
 * Every map URL can also carry the map's view: `?at=lat,lng,zoom` (see lib/mapUrl.ts), so a copied URL shows the same place.
 * Which screen is open is read with react-router's own hooks (useMatch, useParams, useOutlet): there is no second parser.
 */
export const ROUTES = {
  map: "/",
  about: "/about",
  add: "/add",
  bench: (benchId: string) => `/b/${benchId}`,
  update: (benchId: string) => `/b/${benchId}/update`,
} as const;

/** The same URLs as patterns, for <Route path="..."> (relative to the map's layout route) and for `useMatch`. */
export const ROUTE_PATTERNS = {
  bench: "b/:benchId",
  update: "b/:benchId/update",
  add: "add",
  about: "about",
} as const;

/** Matches the bench panel and everything under it (the update sheet), for `useMatch`. */
export const OPEN_BENCH_PATTERN = "/b/:benchId/*";

/** The search parameter of the update sheet: did the user take something, or add something? */
export const UPDATE_MODE_PARAM = "mode";

const BENCH_ID = /^[0-9a-f-]{36}$/i;

/** Bench ids are UUIDs. Checking the shape keeps garbage in the URL from ever reaching the database. */
export const isBenchId = (value: string | undefined): value is string => value !== undefined && BENCH_ID.test(value);

/** Anything unknown means "took" is not assumed: the safe default is "added" (the bench stays). */
export function parseUpdateMode(value: string | null): UpdateMode {
  return value === "took" ? "took" : "added";
}
