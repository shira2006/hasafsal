import { type QueryClient, keepPreviousData, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { roundBounds } from "../../lib/geo";
import { fetchBenchById, fetchBenchesInBounds, fetchNearestBench } from "../../api/benches";
import { isBenchId } from "../../lib/routes";
import type { Bench, Bounds, LatLng } from "../../types";
import { benchKeys } from "./benchCache";

/** Wait this long after the map stops moving before loading, so a fast pan sends one request. */
const AREA_DEBOUNCE_MS = 300;
const NO_BENCHES: Bench[] = [];

/**
 * The benches inside the visible part of the map.
 * - One cache entry per area; while the next area loads, the previous benches stay on the map (no flicker).
 * - Every bench that arrives is also stored as its own entry, so tapping a notice or a pin opens it at once.
 * - If a new area fails to load, the last one that did load stays.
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

  // The last area that really loaded. It is read from the cache, so benches taken since then are not in it.
  const [lastLoaded, setLastLoaded] = useState<typeof area>(null);
  const areaKey = area ? JSON.stringify(area) : null;
  const hasLoaded = query.isSuccess && !query.isPlaceholderData;
  useEffect(() => {
    if (hasLoaded && areaKey) setLastLoaded(JSON.parse(areaKey));
  }, [hasLoaded, areaKey]);
  const benches = query.data ?? (lastLoaded ? queryClient.getQueryData<Bench[]>(benchKeys.list(lastLoaded)) : undefined);
  // Offline, the request waits instead of failing: for the user it is the same
  const hasFailed = query.isError || query.isPaused;

  return {
    benches: benches ?? NO_BENCHES,
    /** false = we do not know yet what is there, which is not the same as "nothing is there" */
    isKnown: benches !== undefined,
    isLoadingArea: query.isFetching && (query.isPlaceholderData || query.isPending),
    /** Nothing could be loaded, and there is nothing older to show */
    isError: hasFailed && benches === undefined,
    reload: () => void query.refetch(),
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

/** The nearest bench is looked up again only after this long ("מה הכי קרוב?" on the empty board). */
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
