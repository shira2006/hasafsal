import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@mantine/hooks";
import { roundBounds } from "../../lib/geo";
import { fetchItemById, fetchItemsInBounds } from "../../lib/items";
import { isBenchId } from "../../lib/routes";
import type { Bounds, Item } from "../../types";
import { benchKeys } from "./benchCache";

/** Wait this long after the map stops moving before loading, so a fast pan sends one request. */
const AREA_DEBOUNCE_MS = 300;

/**
 * The benches inside the visible part of the map.
 * - One cache entry per area; while the next area loads, the previous benches stay on the map (no flicker).
 * - Every bench that arrives is also stored as its own entry, so tapping a heart opens its panel at once.
 * `isLoadingArea` is true while a NEW area is loading (not for background refreshes of the same area).
 */
export function useBenchesInBounds(bounds: Bounds | null) {
  const queryClient = useQueryClient();
  const [settledBounds] = useDebouncedValue(bounds, AREA_DEBOUNCE_MS);
  const area = settledBounds ? roundBounds(settledBounds) : null;

  const query = useQuery({
    queryKey: area ? benchKeys.list(area) : benchKeys.noArea,
    queryFn: async () => {
      const benches = await fetchItemsInBounds(area as Bounds);
      for (const bench of benches) queryClient.setQueryData(benchKeys.detail(bench.id), bench);
      return benches;
    },
    enabled: area !== null,
    placeholderData: keepPreviousData,
  });

  return {
    benches: (query.data ?? []) as Item[],
    isLoadingArea: query.isFetching && (query.isPlaceholderData || query.isPending),
  };
}

/**
 * One bench by id: `Item`, or `null` when it does not exist (any more), or undefined while loading.
 * Taken from the cache when the map already loaded it.
 */
export function useBenchQuery(benchId: string | undefined) {
  return useQuery({
    queryKey: benchKeys.detail(benchId ?? ""),
    queryFn: () => fetchItemById(benchId as string),
    enabled: isBenchId(benchId),
  });
}
