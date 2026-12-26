import { useMemo } from "react";
import { useBenchesInBounds } from "../../../hooks/api/benchQueries";
import { useUnexpiredBenches } from "../../../hooks/api/useBenchExpiry";
import { BOARD_RADIUS_M, benchesWithin, countByCategory, filterAndSort } from "../../../lib/boardList";
import { boundsAround, isInsideBounds } from "../../../lib/geo";
import { useBoardFilter } from "../../../stores/boardFilterStore";
import { useOrigin } from "../../../stores/userLocationStore";

/** Degrees that cover the board's radius to every side, also east-west in Israel (a degree is about 90 km there). */
const RADIUS_DEGREES = BOARD_RADIUS_M / 90_000;

/**
 * The benches of the board: everything within 2 km of the user (one cached query, kept up to date by Realtime), then
 * filtered and sorted here, so changing the filter is instant. `counts` = how many of each category are close enough.
 */
export function useBoardBenches() {
  const origin = useOrigin();
  const { categories, maxMeters, sort } = useBoardFilter();
  const bounds = useMemo(() => (origin ? boundsAround(origin, RADIUS_DEGREES) : null), [origin]);
  const { benches: loaded, loadedArea, hasFailed, reload } = useBenchesInBounds(bounds);
  const benches = useUnexpiredBenches(loaded);

  // Benches of an area that does not include the user say nothing about what is near them (they typed another address)
  const isKnown = origin !== null && loadedArea !== null && isInsideBounds(loadedArea, origin[0], origin[1]);

  const nearby = origin ? benchesWithin(benches, origin, maxMeters) : [];
  return {
    origin,
    /** We do not know yet what is near, which is not the same as "nothing is near" */
    isLoading: !isKnown && !hasFailed,
    isError: !isKnown && hasFailed,
    reload,
    /** Everything close enough, whatever its category */
    nearbyCount: nearby.length,
    counts: countByCategory(nearby),
    shown: filterAndSort(nearby, { categories, sort }),
  };
}
