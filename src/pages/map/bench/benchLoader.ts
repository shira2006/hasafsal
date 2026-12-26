import { type LoaderFunctionArgs, type ShouldRevalidateFunction, redirect } from "react-router";
import { friendlyError } from "../../../lib/errors";
import { isExpired } from "../../../lib/expiry";
import { mapViewInSearch, searchWithMapView } from "../../../lib/mapUrl";
import { MESSAGES } from "../../../lib/messages";
import { queryClient } from "../../../lib/queryClient";
import { ROUTES, isBenchId } from "../../../lib/routes";
import { toast } from "../../../lib/toast";
import { isOwnRemoval } from "../../../hooks/api/benchCache";
import { benchQueryOptions } from "../../../hooks/api/benchQueries";
import type { Bench } from "../../../types";

/** Back to the map, at the place it was looking (the panel closes). */
function leaveToMap(request: Request) {
  const search = searchWithMapView("", mapViewInSearch(new URL(request.url).search));
  return redirect(search ? `${ROUTES.map}?${search}` : ROUTES.map);
}

/**
 * The loader of `b/:benchId`: runs BEFORE the bench panel (or the update sheet) is drawn, so they only ever see a bench
 * that exists. It asks the query cache, so a bench the board or the map already loaded opens at once, and a shared link is fetched.
 * When the bench cannot be shown (no such bench, it has expired, it failed to load) it says why and sends the user back
 * to the map, instead of drawing a panel that has nothing to show.
 */
export async function benchLoader({ params, request }: LoaderFunctionArgs): Promise<Bench> {
  const { benchId } = params;
  if (!isBenchId(benchId)) {
    toast.info(MESSAGES.sharedBenchGone);
    throw leaveToMap(request);
  }

  let bench: Bench | null;
  try {
    bench = await queryClient.ensureQueryData(benchQueryOptions(benchId));
  } catch (error) {
    toast.error(friendlyError(error, MESSAGES.openSharedBenchFailed));
    throw leaveToMap(request);
  }

  if (!bench || isExpired(bench)) {
    // When WE removed it, the action already said so
    if (!isOwnRemoval(queryClient, benchId)) toast.info(MESSAGES.sharedBenchGone);
    throw leaveToMap(request);
  }
  return bench;
}

/**
 * Run the loader again only when the bench changed or when asked to (see useRouteBench), NOT every time the map moves:
 * the map's view is in the URL (`?at=`), and a changed search string would otherwise reload the bench on every pan.
 */
export const benchShouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl, defaultShouldRevalidate }) =>
  currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search ? false : defaultShouldRevalidate;
