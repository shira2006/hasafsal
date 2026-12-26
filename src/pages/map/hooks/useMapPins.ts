import { useMemo } from "react";
import { useBenchesInBounds } from "../../../hooks/api/benchQueries";
import { useUnexpiredBenches } from "../../../hooks/api/useBenchExpiry";
import { useTimedFlag } from "../../../hooks/common/useTimedFlag";
import { matchesCategories } from "../../../lib/boardList";
import { buildPinIndex, pinsInView } from "../../../lib/pins";
import { useBoardFilter } from "../../../stores/boardFilterStore";
import type { Bench } from "../../../types";
import { useMapBounds } from "./useMapBounds";

/** The "loading benches" pill appears only if loading takes longer than this. */
const SLOW_LOAD_MS = 400;
/** Once shown, the pill stays until its drawing animation has finished. */
const PILL_MIN_VISIBLE_MS = 2000;

/** Changes only when the list really does, so the pins are not grouped again on every render. */
const listKey = (benches: Bench[]) => benches.map((bench) => bench.id).join();

/**
 * What to draw on the map: the benches of the visible area that pass the category filter, close ones grouped into one
 * pin with a number. `isLoadingBenches` is for the pill: a slow load of a new area after the USER moved the map.
 */
export function useMapPins() {
  const { bounds, zoom, movedByApp } = useMapBounds();
  const categories = useBoardFilter((filter) => filter.categories);
  const { benches: loaded, isLoadingArea } = useBenchesInBounds(bounds);
  const benches = useUnexpiredBenches(loaded).filter((bench) => matchesCategories(bench, categories));

  const key = listKey(benches);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a bench never changes, so the ids say when the list does
  const index = useMemo(() => buildPinIndex(benches), [key]);
  const pins = useMemo(() => pinsInView(index, bounds, zoom), [index, bounds, zoom]);

  const isLoadingBenches = useTimedFlag(isLoadingArea && !movedByApp, { showAfterMs: SLOW_LOAD_MS, minimumVisibleMs: PILL_MIN_VISIBLE_MS });
  return { pins, isLoadingBenches };
}
