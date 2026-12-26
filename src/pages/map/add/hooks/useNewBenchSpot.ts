import { useEffect } from "react";
import { useDebouncedValue } from "@mantine/hooks";
import { useAddressQuery } from "../../../../hooks/api/addressQueries";
import { useLatestRef } from "../../../../hooks/common/useLatestRef";
import { useUrlMapView } from "../../../../hooks/routing/useUrlMapView";
import { boundsAround, DEFAULT_MAP_CENTER } from "../../../../lib/geo";
import { geocode } from "../../../../api/geocode";
import { formatMapView } from "../../../../lib/mapUrl";
import { MESSAGES } from "../../../../lib/messages";
import { useChosenPlace, useUserAccuracy, useUserAnchor, useUserPosition } from "../../../../stores/userLocationStore";
import type { LatLng, LocationSource } from "../../../../types";
import { useNewBenchPick } from "./useNewBenchPick";

/** Wait after the pin stops moving before looking up its address (the public geocoder asks for politeness). */
const ADDRESS_LOOKUP_DELAY_MS = 500;
/** Above this GPS accuracy we show street + city only: the house number could belong to another building. */
const APPROXIMATE_ADDRESS_ACCURACY_M = 30;
/** Search results near where the map looks are preferred, within about this many degrees (≈ 5 km). */
const SEARCH_NEARBY_DEGREES = 0.05;
/** Close enough to tell one building from the next */
const PLACING_ZOOM = 16.5;

/**
 * Where the new bench goes, and how that was decided. Cheap: no address lookup. The map's pin uses this.
 * DERIVED, not copied into state:  the user's own pick (in the URL)  ??  the user's steady GPS position.
 * So "current location" follows the GPS by itself, and only the user's own pick is stored.
 */
export function useNewBenchPoint() {
  const { pick } = useNewBenchPick();
  const anchor = useUserAnchor();

  const point: LatLng | null = pick?.point ?? anchor;
  const source: LocationSource = pick?.kind ?? (anchor ? "current" : "none");
  return { point, source, pick };
}

/**
 * Opening the add screen without a GPS position: start from where the map looks now, and stay there.
 * (The pin goes into the URL once; from then on it is the user's pick like any other.)
 * On the board there is no such place the user can see, so nothing is guessed: they type an address or open the map.
 */
export function useStartPinWithoutGps() {
  const { pick, pickOnMap } = useNewBenchPick();
  const anchor = useUserAnchor();
  const { look } = useUrlMapView();
  const startRef = useLatestRef(pick === null && anchor === null ? (look?.center ?? null) : null);

  useEffect(() => {
    if (startRef.current) pickOnMap(startRef.current);
  }, [startRef, pickOnMap]);
}

/**
 * Everything the add sheet shows about the location of the new bench: the point, its address (looked up once per
 * place, from the cache), the label for the field, and the actions that change it. (No UI: see AddPage.)
 */
export function useNewBenchSpot() {
  const { point, source, pick } = useNewBenchPoint();
  const { isPlacing, pickSearchResult, clearPick, startPlacing } = useNewBenchPick();
  const { look, text: mapView } = useUrlMapView();
  const chosenPlace = useChosenPlace();
  const viewCenterRef = useLatestRef(look?.center ?? point ?? chosenPlace?.point ?? null);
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
    const center = viewCenterRef.current;
    const result = await geocode(query, center ? boundsAround(center, SEARCH_NEARBY_DEGREES) : null);
    if (!result) return false;
    pickSearchResult([result.lat, result.lng], result.label);
    return true;
  }

  /** Dev-only line under the location field: pin and GPS coordinates. */
  const debugInfo =
    import.meta.env.DEV && point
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
    label: address ?? (source === "none" ? "" : source === "current" ? MESSAGES.currentLocationLabel : MESSAGES.mapLocationLabel),
    isResolvingAddress,
    /** The user is placing the pin on the map (drag, or tap) */
    isPlacing,
    canUseCurrentLocation: userPosition !== null,
    debugInfo,
    searchAddress,
    useCurrentLocation: clearPick,
    startPlacing: () =>
      startPlacing(mapView ?? formatMapView({ center: point ?? chosenPlace?.point ?? DEFAULT_MAP_CENTER, zoom: PLACING_ZOOM })),
  };
}

export type NewBenchSpot = ReturnType<typeof useNewBenchSpot>;
