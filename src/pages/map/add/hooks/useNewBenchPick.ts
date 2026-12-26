import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLatestRef } from "../../../../hooks/common/useLatestRef";
import { ADDRESS_PARAM, PIN_PARAM, PLACING_PARAM, type Pick, parsePick, pickChanges } from "../../../../lib/newBenchUrl";
import { MAP_VIEW_PARAM } from "../../../../lib/mapUrl";
import { mergeSearch } from "../../../../lib/searchParams";
import type { LatLng } from "../../../../types";

/** Is the user placing the new pin on the map right now? (`?placing=1` in the URL) */
export function useIsPlacing(): boolean {
  return new URLSearchParams(useLocation().search).get(PLACING_PARAM) === "1";
}

/**
 * The part of "adding a bench" that the map and the add sheet SHARE: the spot the user picked themselves, and whether
 * they are placing it. Both live in the URL (see lib/newBenchUrl.ts), so there is no store to reset: leaving the add
 * screen forgets them by itself. Writing replaces the history entry. The URL is written only for a DECISION (a search
 * result, "back to current location", "confirm placing"), never while the pin is being dragged.
 * Everything else (the default location, the address, the label) is derived from this plus the GPS: see useNewBenchSpot.
 */
export function useNewBenchPick() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useLatestRef(location);
  const params = new URLSearchParams(location.search);
  const pin = params.get(PIN_PARAM);
  const address = params.get(ADDRESS_PARAM);
  /** The user's own pick, or null = "current location". Changes only when the pick does (not when the map moves). */
  const pick: Pick | null = useMemo(() => parsePick(pin, address), [pin, address]);
  const isPlacing = useIsPlacing();

  const write = useCallback(
    (changes: Record<string, string | null>) => {
      const { pathname, search, state } = locationRef.current;
      navigate({ pathname, search: mergeSearch(search, changes) }, { replace: true, state });
    },
    [navigate, locationRef]
  );

  const actions = useMemo(
    () => ({
      pickOnMap: (point: LatLng) => write(pickChanges({ kind: "map", point })),
      /** The user is done placing the pin: it becomes their pick, and placing mode ends (one write) */
      confirmPlacing: (point: LatLng) => write({ ...pickChanges({ kind: "map", point }), [PLACING_PARAM]: null }),
      pickSearchResult: (point: LatLng, address: string) => write(pickChanges({ kind: "search", point, address })),
      /** Back to "current location" */
      clearPick: () => write(pickChanges(null)),
      /** Placing happens on the map, so this also opens it (`mapView`: where it should look) */
      startPlacing: (mapView: string) => write({ [PLACING_PARAM]: "1", [MAP_VIEW_PARAM]: mapView }),
    }),
    [write]
  );

  return { pick, isPlacing, ...actions };
}
