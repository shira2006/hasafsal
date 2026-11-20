import { useBenchesInBounds } from "../../../hooks/api/benchQueries";
import { useUnexpiredBenches } from "../../../hooks/api/useBenchExpiry";
import { useBenchesRealtime } from "../../../hooks/api/useBenchesRealtime";
import { useDelayedFlag } from "../../../hooks/common/useDelayedFlag";
import { useMapBounds } from "./useMapBounds";

/** The "loading benches" pill appears only if loading takes longer than this. */
const SLOW_LOAD_MS = 400;

/**
 * The benches to draw on the map: those in the visible area (a cached query, kept up to date by Realtime), minus the
 * expired ones. `isLoadingBenches` is for the "loading" pill: a slow load of a new area after the USER moved the map.
 * Use it inside <MapContainer>. When a bench is deleted, the panel that shows it notices by itself (it reads the same
 * cache) and leaves: see BenchPage.
 */
export function useMapBenches() {
  const { bounds, movedByApp } = useMapBounds();
  const { benches: loadedBenches, isLoadingArea } = useBenchesInBounds(bounds);
  const benches = useUnexpiredBenches(loadedBenches);
  useBenchesRealtime();
  const isSlowLoad = useDelayedFlag(isLoadingArea, SLOW_LOAD_MS);

  return { benches, isLoadingBenches: isSlowLoad && !movedByApp };
}
