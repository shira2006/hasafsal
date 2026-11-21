import { useBenchesInBounds } from "../../../hooks/api/benchQueries";
import { useUnexpiredBenches } from "../../../hooks/api/useBenchExpiry";
import { useBenchesRealtime } from "../../../hooks/api/useBenchesRealtime";
import { useTimedFlag } from "../../../hooks/common/useTimedFlag";
import { useMapBounds } from "./useMapBounds";

/** The "loading benches" pill appears only if loading takes longer than this. */
const SLOW_LOAD_MS = 400;
/** Once shown, the pill stays until its drawing animation has finished. */
const PILL_MIN_VISIBLE_MS = 2000;

/**
 * The benches to draw on the map: those in the visible area (a cached query, kept up to date by Realtime), minus the
 * expired ones. `isLoadingBenches` is for the "loading" pill: a slow load of a new area after the USER moved the map.
 * Use it inside <MapContainer>. When a bench is deleted, the panel that shows it notices by itself (it reads the same
 * cache) and leaves: see useRouteBench.
 */
export function useMapBenches() {
  const { bounds, movedByApp } = useMapBounds();
  const { benches: loadedBenches, isLoadingArea } = useBenchesInBounds(bounds);
  const benches = useUnexpiredBenches(loadedBenches);
  useBenchesRealtime();
  const isLoadingBenches = useTimedFlag(isLoadingArea && !movedByApp, {
    showAfterMs: SLOW_LOAD_MS,
    minimumVisibleMs: PILL_MIN_VISIBLE_MS,
  });

  return { benches, isLoadingBenches };
}
