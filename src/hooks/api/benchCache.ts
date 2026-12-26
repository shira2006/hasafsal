import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { isInsideBounds } from "../../lib/geo";
import { rememberOnWay } from "../../lib/onWay";
import type { Bench, Bounds } from "../../types";

/**
 * The cache keys for benches.
 *   ["benches","list",bounds]       the benches of one map area
 *   ["benches","detail",id]         one bench: its Bench, or null once it is gone
 *   ["benches","nearest",pos]       the nearest bench to a position
 *   ["benches","on-way",id]         `true` if THIS browser said "I'm on my way" to the bench
 *   ["benches","own-removal",id]    `true` if THIS browser removed the bench (taking it, "not here", replacing it)
 */
export const benchKeys = {
  /** Used while the map has not reported its area yet: not under "list", so nothing mistakes it for a real area */
  noArea: ["benches", "no-area"] as const,
  lists: () => ["benches", "list"] as const,
  list: (bounds: Bounds) => ["benches", "list", bounds] as const,
  detail: (benchId: string) => ["benches", "detail", benchId] as const,
  nearest: (position: readonly [number, number]) => ["benches", "nearest", position] as const,
  onWay: (benchId: string) => ["benches", "on-way", benchId] as const,
  ownRemoval: (benchId: string) => ["benches", "own-removal", benchId] as const,
};

/** A bench exists (we posted it, or someone else did): show it in the list of every area that contains it. */
export function addBenchToCache(queryClient: QueryClient, bench: Bench) {
  queryClient.setQueryData(benchKeys.detail(bench.id), bench);
  for (const query of queryClient.getQueryCache().findAll({ queryKey: benchKeys.lists() })) {
    const area = query.queryKey[2] as Bounds | undefined;
    if (!area || !isInsideBounds(area, bench.lat, bench.lng)) continue;
    queryClient.setQueryData<Bench[]>(query.queryKey, (list) => (list && !list.some((item) => item.id === bench.id) ? [bench, ...list] : list));
  }
}

/** A bench is gone (taken, replaced, or removed by someone): remove it everywhere. An open panel for it will leave. */
export function removeBenchFromCache(queryClient: QueryClient, benchId: string) {
  queryClient.setQueryData(benchKeys.detail(benchId), null);
  queryClient.setQueriesData<Bench[]>({ queryKey: benchKeys.lists() }, (list) => list?.filter((item) => item.id !== benchId));
}

/** We said we are on our way: show the new count wherever the bench is shown. (Nothing else about a bench ever changes.) */
export function setOnWayCount(queryClient: QueryClient, benchId: string, count: number) {
  const withCount = (bench: Bench) => (bench.id === benchId ? { ...bench, on_way_count: count } : bench);
  rememberOnWay(benchId);
  queryClient.setQueryData(benchKeys.onWay(benchId), true);
  queryClient.setQueryData<Bench | null>(benchKeys.detail(benchId), (bench) => bench && withCount(bench));
  queryClient.setQueriesData<Bench[]>({ queryKey: benchKeys.lists() }, (list) => list?.map(withCount));
}

/**
 * "This browser removed that bench." When a bench disappears under an open panel, the panel leaves; this is how it tells
 * "I removed it" (no message) from "someone else took it" (an apology message). It lives in the query cache like all other
 * knowledge about benches, so it needs no timers: the cache forgets it by itself.
 */
export const markOwnRemoval = (queryClient: QueryClient, benchId: string) => queryClient.setQueryData(benchKeys.ownRemoval(benchId), true);
export const unmarkOwnRemoval = (queryClient: QueryClient, benchId: string) => queryClient.removeQueries({ queryKey: benchKeys.ownRemoval(benchId) });
export const isOwnRemoval = (queryClient: QueryClient, benchId: string) => queryClient.getQueryData(benchKeys.ownRemoval(benchId)) === true;

/** What the cache held for a bench before an optimistic removal, so a failed removal can put it back. */
export interface BenchSnapshot {
  benchId: string;
  detail: Bench | null | undefined;
  lists: [QueryKey, Bench[] | undefined][];
}

/** Remove the bench from the screen right away (before the server answered), marked as our own. Returns how to undo it. */
export function removeBenchOptimistically(queryClient: QueryClient, benchId: string): BenchSnapshot {
  const snapshot: BenchSnapshot = {
    benchId,
    detail: queryClient.getQueryData<Bench | null>(benchKeys.detail(benchId)),
    lists: queryClient.getQueriesData<Bench[]>({ queryKey: benchKeys.lists() }),
  };
  markOwnRemoval(queryClient, benchId);
  removeBenchFromCache(queryClient, benchId);
  return snapshot;
}

/** Undo removeBenchOptimistically: the removal failed, the bench is still there. */
export function restoreBench(queryClient: QueryClient, snapshot: BenchSnapshot) {
  unmarkOwnRemoval(queryClient, snapshot.benchId);
  queryClient.setQueryData(benchKeys.detail(snapshot.benchId), snapshot.detail);
  for (const [key, list] of snapshot.lists) queryClient.setQueryData(key, list);
}
