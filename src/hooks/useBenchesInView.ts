import { useCallback, useEffect, useMemo, useState } from "react";
import { useDocumentVisibility, usePrevious } from "@mantine/hooks";
import { fetchItemsInBounds, subscribeItems } from "../lib/items";
import { friendlyError } from "../lib/errors";
import { MESSAGES } from "../lib/messages";
import type { Bounds, Item } from "../types";
import { useDelayedFlag } from "./useDelayedFlag";
import { useLatestRef } from "./useLatestRef";
import { useToasts } from "./useToasts";

/** Wait this long after the map stops moving before loading, so a fast pan sends one request. */
const LOAD_DEBOUNCE_MS = 300;
/** Show the "loading benches" pill only if loading takes longer than this. */
const SLOW_LOAD_MS = 400;

interface Options {
  /** Someone (maybe this user) deleted a bench. Called after it was removed from the list. */
  onBenchDeleted: (benchId: string) => void;
}

/**
 * One request to load the benches of an area.
 * `isByUser`: the user dragged or zoomed the map (or it is the first load). Reloads and moves the app made itself
 * (tapping a heart, recentering) are quiet: they never show the "loading benches" pill.
 */
interface LoadRequest {
  bounds: Bounds;
  isByUser: boolean;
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
export function useBenchesInView({ onBenchDeleted }: Options) {
  const toast = useToasts();
  const [benchesById, setBenchesById] = useState<Map<string, Item>>(new Map());
  const [loadRequest, setLoadRequest] = useState<LoadRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isSlowLoad = useDelayedFlag(isLoading, SLOW_LOAD_MS);

  const visibleBounds = loadRequest?.bounds ?? null;
  const visibleBoundsRef = useLatestRef(visibleBounds);
  const onBenchDeletedRef = useLatestRef(onBenchDeleted);

  const benches = useMemo(() => [...benchesById.values()], [benchesById]);

  /** Called by the map after every move. `movedByApp` = the app moved the map, not the user. */
  const handleBoundsChange = useCallback((bounds: Bounds, movedByApp: boolean) => {
    setLoadRequest({ bounds, isByUser: !movedByApp });
  }, []);

  /** Load the same area again (tab resumed, connection back). Quiet: no loading pill. */
  const reload = useCallback(() => {
    setLoadRequest((previous) => previous && { bounds: previous.bounds, isByUser: false });
  }, []);

  /** Add or replace one bench in the list (for example a bench opened from a link, outside the view). */
  const rememberBench = useCallback((bench: Item) => {
    setBenchesById((previous) => new Map(previous).set(bench.id, bench));
  }, []);

  // Load the benches of the requested area (debounced)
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
  }, [loadRequest, toast]);

  // Realtime: subscribed only while the tab is visible
  const visibility = useDocumentVisibility();
  useEffect(() => {
    if (visibility !== "visible") return;
    return subscribeItems(
      (insertedBench) => {
        const bounds = visibleBoundsRef.current;
        if (bounds && !isInside(bounds, insertedBench)) return; // ignore new benches outside the view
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
  }, [visibility, visibleBoundsRef, onBenchDeletedRef, rememberBench]);

  // Coming back to the tab: reload, because we missed Realtime events while it was hidden
  const previousVisibility = usePrevious(visibility);
  useEffect(() => {
    if (previousVisibility === "hidden" && visibility === "visible") reload();
  }, [previousVisibility, visibility, reload]);

  return {
    benches,
    benchesById,
    visibleBounds,
    /** True while a slow load that the user caused is running (drives the "loading benches" pill). */
    isSlowUserLoad: isSlowLoad && (loadRequest?.isByUser ?? false),
    handleBoundsChange,
    rememberBench,
    reload,
  };
}
