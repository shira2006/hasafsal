import { matchPath } from "react-router";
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
 */
export const ROUTES = {
  map: "/",
  about: "/about",
  add: "/add",
  bench: (benchId: string) => `/b/${benchId}`,
  update: (benchId: string, mode: UpdateMode) => `/b/${benchId}/update?mode=${mode}`,
} as const;

/** The same URLs as patterns, for <Route path="...">. */
export const ROUTE_PATTERNS = {
  bench: "b/:benchId",
  update: "b/:benchId/update",
  add: "add",
  about: "about",
} as const;

/** What a URL means for the screen. */
export type AppRoute =
  | { type: "map" }
  | { type: "bench"; benchId: string }
  | { type: "update"; benchId: string; mode: UpdateMode }
  | { type: "add" }
  | { type: "about" };

const BENCH_ID = /^[0-9a-f-]{36}$/i;

/** Bench ids are UUIDs. Checking the shape keeps garbage in the URL from ever reaching the database. */
export const isBenchId = (value: string | undefined): value is string => value !== undefined && BENCH_ID.test(value);

/** Anything unknown means "took" is not assumed: the safe default is "added" (the bench stays). */
export function parseUpdateMode(value: string | null): UpdateMode {
  return value === "took" ? "took" : "added";
}

/** Turns a URL into the screen it stands for. Unknown URLs mean the map. */
export function parseRoute(pathname: string, search = ""): AppRoute {
  const update = matchPath("/b/:benchId/update", pathname);
  if (update && isBenchId(update.params.benchId)) {
    return { type: "update", benchId: update.params.benchId, mode: parseUpdateMode(new URLSearchParams(search).get("mode")) };
  }
  const bench = matchPath("/b/:benchId", pathname);
  if (bench && isBenchId(bench.params.benchId)) return { type: "bench", benchId: bench.params.benchId };
  if (matchPath("/add", pathname)) return { type: "add" };
  if (matchPath("/about", pathname)) return { type: "about" };
  return { type: "map" };
}

/** A panel is a sheet next to (desktop) or over (mobile) the map. The About page is a page, not a panel. */
export const isPanelRoute = (route: AppRoute) => route.type === "bench" || route.type === "update" || route.type === "add";

/** The bench the screen is about: its heart is highlighted on the map. */
export const selectedBenchIdOf = (route: AppRoute): string | null =>
  route.type === "bench" || route.type === "update" ? route.benchId : null;
