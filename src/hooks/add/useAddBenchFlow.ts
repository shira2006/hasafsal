import { useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@mantine/hooks";
import { useCallback, useEffect, useRef, useState } from "react";
import { createItem } from "../../lib/items";
import { geocode } from "../../lib/geocode";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";
import type { BenchDraft, Bounds, Item, LatLng, LocationSource } from "../../types";
import { addBenchToCache } from "../../queries/benchCache";
import { useAddressQuery } from "../../queries/addressQueries";
import { useLatestRef } from "../common/useLatestRef";
import { useStablePosition } from "../map/useStablePosition";

/** Wait after the pin stops moving before looking up its address (one request at a time, Nominatim rules). */
const ADDRESS_LOOKUP_DELAY_MS = 500;
/** Above this GPS accuracy we show street + city only: the house number could belong to another building. */
const APPROXIMATE_ADDRESS_ACCURACY_M = 30;
/** "Current location" follows the GPS, but only after you moved more than this (the GPS jitters while you stand still). */
const FOLLOW_GPS_MIN_MOVE_M = 15;

interface Options {
  /** The add sheet is the open screen. Everything here is idle (and hidden) while it is closed. */
  isOpen: boolean;
  /** Where the user is (GPS) */
  userPosition: LatLng | null;
  userAccuracyMeters: number | null;
  /** What the map shows: the middle of it, and its bounds (used to prefer nearby search results) */
  mapCenter: LatLng | null;
  mapBounds: Bounds | null;
  focusOn: (position: LatLng) => void;
  /** The new bench was saved. */
  onPublished: (bench: Item) => void;
}

/** A spot the user picked themselves, instead of the default "current location". */
type Selection = { kind: "map"; point: LatLng } | { kind: "search"; point: LatLng; address: string };

/**
 * The "add a bench" flow: where the new bench is, its address, and publishing it. (No UI: see AddBenchSheet.)
 *
 * The location is DERIVED, not copied into state:
 *   the spot the user picked (drag, tap or search)  ??  the user's GPS position  ??  the middle of the map
 * so "current location" follows the GPS by itself. Only the user's own pick is state.
 */
export function useAddBenchFlow({ isOpen, userPosition, userAccuracyMeters, mapCenter, mapBounds, focusOn, onPublished }: Options) {
  const [selection, setSelection] = useState<Selection | null>(null);
  /** Placing mode: the user drags the heart (or taps the map) to set the exact spot. */
  const [isPlacingState, setIsPlacingOnMap] = useState(false);
  const queryClient = useQueryClient();

  const mapBoundsRef = useLatestRef(mapBounds);

  const stableUserPosition = useStablePosition(userPosition, FOLLOW_GPS_MIN_MOVE_M);
  const chosenLocation = isOpen ? (selection?.point ?? stableUserPosition ?? mapCenter) : null;
  const locationSource: LocationSource = selection?.kind ?? (stableUserPosition ? "current" : "map");

  // Closing the sheet forgets the previous pick, so the next time starts fresh at the user's position.
  // Without a GPS position, start from the middle of the map as it is when the sheet opens (and stay there).
  useEffect(() => {
    if (!isOpen) {
      setSelection(null);
      setIsPlacingOnMap(false);
    } else if (!stableUserPosition && mapCenter) {
      setSelection((previous) => previous ?? { kind: "map", point: mapCenter });
    }
  }, [isOpen, stableUserPosition, mapCenter]);

  // When the sheet opens, bring the new bench's spot into view (once per opening)
  const didFocusRef = useRef(false);
  useEffect(() => {
    if (!isOpen) {
      didFocusRef.current = false;
    } else if (chosenLocation && !didFocusRef.current) {
      didFocusRef.current = true;
      focusOn(chosenLocation);
    }
  }, [isOpen, chosenLocation, focusOn]);

  // The street address of the chosen location: a cached query (the public geocoder is asked once per place), started
  // after the pin has stood still for a moment. A typed address already has its label, so it needs no lookup.
  const [settledLocation] = useDebouncedValue(chosenLocation, ADDRESS_LOOKUP_DELAY_MS);
  const needsLookup = isOpen && locationSource !== "search";
  // With a rough GPS fix, show the street and city without a house number
  const approximate = locationSource === "current" && (userAccuracyMeters ?? 0) > APPROXIMATE_ADDRESS_ACCURACY_M;
  const lookup = useAddressQuery(needsLookup ? settledLocation : null, { approximate });

  // An address counts only for the exact point it was found for (never a stale one while the pin is moving)
  const lookedUpAddress = settledLocation === chosenLocation ? (lookup.data ?? null) : null;
  const resolvedAddress = selection?.kind === "search" ? selection.address : lookedUpAddress;
  const isResolvingAddress = needsLookup && resolvedAddress === null && (settledLocation !== chosenLocation || lookup.isFetching);

  /** The pin was dragged or the map was tapped. */
  const moveToMapPoint = useCallback((point: LatLng) => setSelection({ kind: "map", point }), []);

  /** Search a typed address. Returns false if nothing was found. */
  async function searchAddress(query: string): Promise<boolean> {
    const result = await geocode(query, mapBoundsRef.current);
    if (!result) return false;
    const point: LatLng = [result.lat, result.lng];
    setSelection({ kind: "search", point, address: result.label });
    focusOn(point);
    return true;
  }

  /** Go back to "current location" (drop the user's own pick). */
  function switchToCurrentLocation() {
    if (!userPosition) return;
    setSelection(null);
    focusOn(stableUserPosition ?? userPosition);
  }

  async function publish(draft: BenchDraft) {
    if (!chosenLocation) return;
    let bench: Item;
    try {
      // Save the address only if it was really found (not the generic "current location" text)
      bench = await createItem({
        ...draft,
        address: resolvedAddress,
        lat: chosenLocation[0],
        lng: chosenLocation[1],
      });
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.publishFailed));
      return;
    }
    // Saved. (Outside the try: a problem below must not be reported as "publishing failed".)
    addBenchToCache(queryClient, bench); // its heart shows on the map at once
    onPublished(bench);
  }

  const locationLabel = resolvedAddress ?? (locationSource === "current" ? MESSAGES.currentLocationLabel : MESSAGES.mapLocationLabel);

  /** Dev-only line under the location field: pin and GPS coordinates. */
  const debugInfo = chosenLocation
    ? `pin ${chosenLocation[0].toFixed(5)}, ${chosenLocation[1].toFixed(5)} | gps ${
        userPosition ? `${userPosition[0].toFixed(5)}, ${userPosition[1].toFixed(5)}` : "none"
      } ±${Math.round(userAccuracyMeters ?? 0)}m | source: ${locationSource}`
    : "";

  return {
    /** Where the new bench will be; null while the add sheet is closed (so the map shows no new-bench pin). */
    chosenLocation,
    locationSource,
    locationLabel,
    isResolvingAddress,
    isPlacingOnMap: isOpen && isPlacingState,
    setIsPlacingOnMap,
    canUseCurrentLocation: userPosition !== null,
    debugInfo,
    moveToMapPoint,
    searchAddress,
    switchToCurrentLocation,
    publish,
  };
}

export type AddBenchFlow = ReturnType<typeof useAddBenchFlow>;
