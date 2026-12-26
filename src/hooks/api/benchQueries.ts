import { type QueryClient, keepPreviousData, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@mantine/hooks";
import { roundBounds } from "../../lib/geo";
import { fetchBenchById, fetchBenchesInBounds, fetchNearestBench } from "../../api/benches";
import { isBenchId } from "../../lib/routes";
import type { Bench, Bounds, LatLng } from "../../types";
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
      const benches = await fetchBenchesInBounds(area as Bounds);
      for (const bench of benches) queryClient.setQueryData(benchKeys.detail(bench.id), bench);
      return benches;
    },
    enabled: area !== null,
    placeholderData: keepPreviousData,
  });

  return {
    benches: (query.data ?? []) as Bench[],
    isLoadingArea: query.isFetching && (query.isPlaceholderData || query.isPending),
  };
}

/** What to ask the cache for one bench by id: `Bench`, or `null` when it does not exist (any more). */
export const benchQueryOptions = (benchId: string) =>
  queryOptions({ queryKey: benchKeys.detail(benchId), queryFn: () => fetchBenchById(benchId) });

/**
 * One bench by id: `Bench`, or `null` when it does not exist (any more), or undefined while loading.
 * Taken from the cache when the map already loaded it.
 */
export function useBenchQuery(benchId: string | undefined) {
  return useQuery({ ...benchQueryOptions(benchId ?? ""), enabled: isBenchId(benchId) });
}

/** The nearest bench is looked up again only after this long (the heart button and the startup check share it). */
const NEAREST_FRESH_MS = 60_000;

/**
 * The nearest bench to a position, even far outside the visible map (`null` if there are none), with its distance.
 * Cached per position, and the bench itself is stored as its own entry so its panel opens at once.
 */
export async function fetchNearest(queryClient: QueryClient, position: LatLng) {
  const nearest = await queryClient.fetchQuery({
    queryKey: benchKeys.nearest(position),
    queryFn: () => fetchNearestBench(position[0], position[1]),
    staleTime: NEAREST_FRESH_MS,
  });
  if (nearest) queryClient.setQueryData(benchKeys.detail(nearest.bench.id), nearest.bench);
  return nearest;
}
