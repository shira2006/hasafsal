/**
 * The app's URLs, in one place. The app uses hash routing (the part after `#`), because the site is on
 * GitHub Pages, which only serves files: a path like /about would answer 404 on refresh, a hash never does.
 *
 *   #/                        the map
 *   #/b/<id>                  a bench (this is also the share link, so shared links keep working)
 *   #/b/<id>/update           the update sheet of a bench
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

/**
 * The same URLs as patterns, for <Route path="..."> (relative to their parent route). The update sheet is a child of
 * the bench route (`b/:benchId`), which loads the bench once for both.
 */
export const ROUTE_PATTERNS = {
  bench: "b/:benchId",
  update: "update",
  add: "add",
  about: "about",
} as const;

/** The panels as full patterns, for `useMatch` (see hooks/routing/usePanel.ts). */
export const PANEL_PATTERNS = {
  bench: "/b/:benchId",
  update: "/b/:benchId/update",
  add: "/add",
} as const;


const BENCH_ID = /^[0-9a-f-]{36}$/i;

/** Bench ids are UUIDs. Checking the shape keeps garbage in the URL from ever reaching the database. */
export const isBenchId = (value: string | undefined): value is string => value !== undefined && BENCH_ID.test(value);
