import { useEffect } from "react";
import { useRevalidator, useRouteLoaderData } from "react-router";
import { useBenchQuery } from "../../../../hooks/api/benchQueries";
import { useIsExpired } from "../../../../hooks/api/useBenchExpiry";
import type { Bench } from "../../../../types";

/** The id of the bench route in the route table (router.tsx) */
export const BENCH_ROUTE_ID = "bench";

/**
 * The bench of the open `#/b/<id>` route, already loaded by the route's loader (see benchLoader.ts): use it in the
 * bench panel and the update sheet. The cache's copy is shown when there is one: a bench never changes (an update
 * replaces it with a new one), except how many people are on their way to it.
 *
 * It also watches for the bench going away while its panel is open (someone else took it, or it expired): then the
 * loader is run again, finds the bench gone, and sends the user back to the map.
 */
export function useRouteBench(): Bench {
  const bench = useRouteLoaderData(BENCH_ROUTE_ID) as Bench;
  const { data: current } = useBenchQuery(bench.id); // `null` once the cache says it is gone
  const hasExpired = useIsExpired(bench);
  const { revalidate } = useRevalidator();

  const isGone = current === null || hasExpired;
  useEffect(() => {
    if (isGone) revalidate();
  }, [isGone, revalidate]);

  return current ?? bench;
}
