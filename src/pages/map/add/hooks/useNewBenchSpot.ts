import { useDebouncedValue } from "@mantine/hooks";
import { useLocation } from "react-router";
import { useLatestRef } from "../../../../hooks/common/useLatestRef";
import { geocode } from "../../../../lib/geocode";
import { boundsAround } from "../../../../lib/geo";
import { mapViewInSearch, parseMapView } from "../../../../lib/mapUrl";
import { MESSAGES } from "../../../../lib/messages";
import { useAddressQuery } from "../../../../hooks/api/addressQueries";
import { useNewBenchStore } from "../../../../stores/newBenchStore";
import { useUserAccuracy, useUserPosition } from "../../../../stores/userLocationStore";
import type { LatLng, LocationSource } from "../../../../types";
import { useStablePosition } from "./useStablePosition";

/** Wait after the pin stops moving before looking up its address (the public geocoder asks for politeness). */
const ADDRESS_LOOKUP_DELAY_MS = 500;
/** Above this GPS accuracy we show street + city only: the house number could belong to another building. */
const APPROXIMATE_ADDRESS_ACCURACY_M = 30;
/** "Current location" follows the GPS, but only after you moved more than this (the GPS jitters while you stand still). */
const FOLLOW_GPS_MIN_MOVE_M = 15;
/** Search results near where the map looks are preferred, within about this many degrees (≈ 5 km). */
const SEARCH_NEARBY_DEGREES = 0.05;

/**
 * Where the new bench goes, and how that was decided. Cheap: no address lookup. The map's pin uses this.
 * DERIVED, not copied into state:  the user's own pick (drag, tap or search)  ??  the user's GPS position.
 * So "current location" follows the GPS by itself, and only the user's own pick is stored.
 */
export function useNewBenchPoint() {
  const pick = useNewBenchStore((state) => state.pick);
  const stableUserPosition = useStablePosition(useUserPosition(), FOLLOW_GPS_MIN_MOVE_M);

  const point: LatLng | null = pick?.point ?? stableUserPosition;
  const source: LocationSource = pick?.kind ?? (stableUserPosition ? "current" : "map");
  return { point, source, pick };
}

/**
 * Everything the add sheet shows about the location of the new bench: the point, its address (looked up once per
 * place, from the cache), the label for the field, and the actions that change it. (No UI: see AddBenchSheet.)
 */
export function useNewBenchSpot() {
  const { point, source, pick } = useNewBenchPoint();
  const store = useNewBenchStore;
  const locationRef = useLatestRef(useLocation());
  const userPosition = useUserPosition();
  const accuracyMeters = useUserAccuracy();

  // The street address: a cached query, started after the pin has stood still for a moment. A typed address already
  // has its label, so it needs no lookup. With a rough GPS fix, street and city only (no house number).
  const [settledPoint] = useDebouncedValue(point, ADDRESS_LOOKUP_DELAY_MS);
  const needsLookup = point !== null && source !== "search";
  const approximate = source === "current" && (accuracyMeters ?? 0) > APPROXIMATE_ADDRESS_ACCURACY_M;
  const lookup = useAddressQuery(needsLookup ? settledPoint : null, { approximate });

  // An address counts only for the exact point it was found for (never a stale one while the pin is moving)
  const lookedUpAddress = settledPoint === point ? (lookup.data ?? null) : null;
  const address = pick?.kind === "search" ? pick.address : lookedUpAddress;
  const isResolvingAddress = needsLookup && address === null && (settledPoint !== point || lookup.isFetching);

  /** Search a typed address. Returns false if nothing was found. */
  async function searchAddress(query: string): Promise<boolean> {
    // Prefer results near where the map looks (the view is in the URL)
    const center = parseMapView(mapViewInSearch(locationRef.current.search))?.center ?? null;
    const result = await geocode(query, center ? boundsAround(center, SEARCH_NEARBY_DEGREES) : null);
    if (!result) return false;
    store.getState().pickSearchResult([result.lat, result.lng], result.label);
    return true;
  }

  /** Dev-only line under the location field: pin and GPS coordinates. */
  const debugInfo = point
    ? `pin ${point[0].toFixed(5)}, ${point[1].toFixed(5)} | gps ${
        userPosition ? `${userPosition[0].toFixed(5)}, ${userPosition[1].toFixed(5)}` : "none"
      } ±${Math.round(accuracyMeters ?? 0)}m | source: ${source}`
    : "";

  return {
    point,
    source,
    /** The street address, or null while unknown */
    address,
    /** What the location field shows */
    label: address ?? (source === "current" ? MESSAGES.currentLocationLabel : MESSAGES.mapLocationLabel),
    isResolvingAddress,
    /** The user is placing the pin on the map (drag, or tap) */
    isPlacing: useNewBenchStore((state) => state.isPlacing),
    canUseCurrentLocation: userPosition !== null,
    debugInfo,
    searchAddress,
    /** Back to "current location" */
    useCurrentLocation: () => store.getState().clearPick(),
    startPlacing: () => store.getState().setPlacing(true),
  };
}

export type NewBenchSpot = ReturnType<typeof useNewBenchSpot>;
