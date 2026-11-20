import { useCallback, useEffect, useRef, useState } from "react";
import { MESSAGES } from "../lib/messages";
import { useDocumentVisibility } from "@mantine/hooks";
import { fetchItemsInBounds, subscribeItems } from "../lib/items";
import { friendlyError } from "../lib/errors";
import { useToasts } from "./useToasts";
import type { Bounds, Item } from "../types";
import { useDelayedFlag } from "./useDelayedFlag";
import { useLatestRef } from "./useLatestRef";

/** Wait this long after the map stops moving before loading, so a fast pan sends one request. */
const LOAD_DEBOUNCE_MS = 300;
/** Show the "loading benches" pill only if loading takes longer than this. */
const SLOW_LOAD_MS = 400;

interface Options {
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
export function useBenchesInView({ onBenchDeleted }: Options) {
  const toast = useToasts();
  const [benchesById, setBenchesById] = useState<Map<string, Item>>(new Map());
  const [visibleBounds, setVisibleBounds] = useState<Bounds | null>(null);
  const [reloadCounter, setReloadCounter] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // The loading pill is shown only for loads the user caused (dragging or zooming the map, or the first load),
  // never for map moves the app made itself (tapping a heart, recentering, resizing the panel).
  const [isCurrentLoadByUser, setIsCurrentLoadByUser] = useState(true);
  const isNextLoadByUserRef = useRef(true);
  const isSlowLoad = useDelayedFlag(isLoading, SLOW_LOAD_MS);

  const visibleBoundsRef = useLatestRef(visibleBounds);
  const onBenchDeletedRef = useLatestRef(onBenchDeleted);

  const reload = useCallback(() => setReloadCounter((count) => count + 1), []);

  /** Add or replace one bench in the list (for example a bench opened from a link, outside the view). */
  const rememberBench = useCallback((bench: Item) => {
    setBenchesById((previous) => new Map(previous).set(bench.id, bench));
  }, []);

  /** Called by the map after every move. `movedByApp` = the app moved the map, not the user. */
  const handleBoundsChange = useCallback((bounds: Bounds, movedByApp: boolean) => {
    isNextLoadByUserRef.current = !movedByApp;
    setVisibleBounds(bounds);
  }, []);

  // Load the benches of the visible area (debounced)
  useEffect(() => {
    if (!visibleBounds) return;
    let isStale = false; // an older response must not overwrite a newer one

    setIsCurrentLoadByUser(isNextLoadByUserRef.current);
    isNextLoadByUserRef.current = false; // reloads (tab resumed, connection back) are quiet

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const benches = await fetchItemsInBounds(visibleBounds);
        if (isStale) return;
        setBenchesById(new Map(benches.map((bench) => [bench.id, bench])));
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
  }, [visibleBounds, reloadCounter, toast]);

  // Realtime: subscribed only while the tab is visible
  const visibility = useDocumentVisibility();
  useEffect(() => {
    if (visibility !== "visible") return;
    const unsubscribe = subscribeItems(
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
    return unsubscribe;
  }, [visibility, visibleBoundsRef, onBenchDeletedRef, rememberBench]);

  // Coming back to the tab: reload, because we missed Realtime events while hidden
  const wasHiddenRef = useRef(false);
  useEffect(() => {
    if (visibility === "hidden") {
      wasHiddenRef.current = true;
    } else if (wasHiddenRef.current) {
      wasHiddenRef.current = false;
      reload();
    }
  }, [visibility, reload]);

  return {
    benchesById,
    visibleBounds,
    /** True while a slow load that the user caused is running (drives the "loading benches" pill). */
    isSlowUserLoad: isSlowLoad && isCurrentLoadByUser,
    handleBoundsChange,
    rememberBench,
    reload,
  };
}
