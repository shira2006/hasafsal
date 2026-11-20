import type { QueryClient } from "@tanstack/react-query";
import { isInsideBounds } from "../../lib/geo";
import type { Bounds, Item } from "../../types";

/**
 * The cache keys for benches.
 *   ["benches","list",bounds]   the benches of one map area
 *   ["benches","detail",id]     one bench: its Item, or null once it is gone
 *   ["benches","nearest",pos]   the nearest bench to a position
 */
export const benchKeys = {
  /** Used while the map has not reported its area yet: not under "list", so nothing mistakes it for a real area */
  noArea: ["benches", "no-area"] as const,
  lists: () => ["benches", "list"] as const,
  list: (bounds: Bounds) => ["benches", "list", bounds] as const,
  detail: (benchId: string) => ["benches", "detail", benchId] as const,
  nearest: (position: readonly [number, number]) => ["benches", "nearest", position] as const,
};

/** A bench exists (we posted it, or someone else did): show it in the list of every area that contains it. */
export function addBenchToCache(queryClient: QueryClient, bench: Item) {
  queryClient.setQueryData(benchKeys.detail(bench.id), bench);
  for (const query of queryClient.getQueryCache().findAll({ queryKey: benchKeys.lists() })) {
    const area = query.queryKey[2] as Bounds | undefined;
    if (!area || !isInsideBounds(area, bench.lat, bench.lng)) continue;
    queryClient.setQueryData<Item[]>(query.queryKey, (list) => (list && !list.some((item) => item.id === bench.id) ? [bench, ...list] : list));
  }
}

/** A bench is gone (taken, replaced, or removed by someone): remove it everywhere. An open panel for it will leave. */
export function removeBenchFromCache(queryClient: QueryClient, benchId: string) {
  queryClient.setQueryData(benchKeys.detail(benchId), null);
  queryClient.setQueriesData<Item[]>({ queryKey: benchKeys.lists() }, (list) => list?.filter((item) => item.id !== benchId));
}
