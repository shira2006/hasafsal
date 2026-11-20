import { useCallback, useEffect, useMemo, useState } from "react";
import { useDocumentVisibility, usePrevious } from "@mantine/hooks";
import { fetchItemsInBounds, subscribeItems } from "../../lib/items";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";
import type { Bounds, Item } from "../../types";
import { useDelayedFlag } from "../common/useDelayedFlag";
import { useLatestRef } from "../common/useLatestRef";

/** Wait this long after the map stops moving before loading, so a fast pan sends one request. */
const LOAD_DEBOUNCE_MS = 300;
/** A load counts as "slow" (worth a loading indicator) after this long. */
const SLOW_LOAD_MS = 400;

interface Options {
  /** The area the map shows (from useMapViewport). null until the map reports it. */
  bounds: Bounds | null;
  /** Someone (maybe this user) deleted a bench. Called after it was removed from the list. */
  onBenchDeleted: (benchId: string) => void;
}

const isInside = (bounds: Bounds, bench: Item) =>
  bench.lat >= bounds.south && bench.lat <= bounds.north && bench.lng >= bounds.west && bench.lng <= bounds.east;

/**
 * The benches inside the visible part of the map.
 * - Loads only the visible bounds. Each load REPLACES the list, so benches taken while the app
 *   was in the background disappear, and far-away benches do not stay in memory.
 * - Realtime is connected only while the tab is visible (saves connections from the free-tier limit),
 *   and the list is reloaded when the tab comes back.
 */
export function useBenchesInView({ bounds, onBenchDeleted }: Options) {
  const [benchesById, setBenchesById] = useState<Map<string, Item>>(new Map());
  const [reloadCount, setReloadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const isSlowLoad = useDelayedFlag(isLoading, SLOW_LOAD_MS);

  const boundsRef = useLatestRef(bounds);
  const onBenchDeletedRef = useLatestRef(onBenchDeleted);

  const benches = useMemo(() => [...benchesById.values()], [benchesById]);

  /** Load the same area again (tab resumed, connection back). */
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  /** Add or replace one bench in the list (for example a bench opened from a link, outside the view). */
  const rememberBench = useCallback((bench: Item) => {
    setBenchesById((previous) => new Map(previous).set(bench.id, bench));
  }, []);

  // One request per (area, reload number): a new area or a reload runs the effect below again
  const loadRequest = useMemo(() => (bounds ? { bounds, reloadCount } : null), [bounds, reloadCount]);

  // Load the benches of the visible area (debounced)
  useEffect(() => {
    if (!loadRequest) return;
    let isStale = false; // an older response must not overwrite a newer one

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const loaded = await fetchItemsInBounds(loadRequest.bounds);
        if (isStale) return;
        setBenchesById(new Map(loaded.map((bench) => [bench.id, bench])));
      } catch (error) {
        if (isStale) return;
        toast.error(friendlyError(error, MESSAGES.loadBenchesFailed));
      } finally {
        if (!isStale) setIsLoading(false);
      }
    }, LOAD_DEBOUNCE_MS);

    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [loadRequest]);

  // Realtime: subscribed only while the tab is visible
  const visibility = useDocumentVisibility();
  useEffect(() => {
    if (visibility !== "visible") return;
    return subscribeItems(
      (insertedBench) => {
        const currentBounds = boundsRef.current;
        if (currentBounds && !isInside(currentBounds, insertedBench)) return; // ignore new benches outside the view
        rememberBench(insertedBench);
      },
      (deletedBenchId) => {
        setBenchesById((previous) => {
          const next = new Map(previous);
          next.delete(deletedBenchId);
          return next;
        });
        onBenchDeletedRef.current(deletedBenchId);
      }
    );
  }, [visibility, boundsRef, onBenchDeletedRef, rememberBench]);

  // Coming back to the tab: reload, because we missed Realtime events while it was hidden
  const previousVisibility = usePrevious(visibility);
  useEffect(() => {
    if (previousVisibility === "hidden" && visibility === "visible") reload();
  }, [previousVisibility, visibility, reload]);

  return {
    benches,
    benchesById,
    /** True while a load takes longer than expected (drives the "loading benches" pill). */
    isSlowLoad,
    rememberBench,
    reload,
  };
}
