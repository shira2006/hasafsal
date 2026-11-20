import { useCallback, useEffect, useRef, useState } from "react";
import { createItem } from "../../lib/items";
import { geocode, reverseGeocode } from "../../lib/geocode";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";
import type { BenchDraft, Bounds, LatLng, LocationSource } from "../../types";
import { useLatestRef } from "../common/useLatestRef";
import { useStablePosition } from "../map/useStablePosition";

/** Wait after the pin stops moving before looking up its address (one request at a time, Nominatim rules). */
const ADDRESS_LOOKUP_DELAY_MS = 500;
const ADDRESS_RETRY_DELAY_MS = 2000;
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
  onPublished: (benchId: string) => void;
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
  /** The street address found for `point`, so a stale address is never shown for another point. */
  const [lookup, setLookup] = useState<{ point: LatLng; address: string } | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const userAccuracyRef = useLatestRef(userAccuracyMeters);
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

  // Look up the real address of the chosen location (debounced, one request at a time, one retry)
  useEffect(() => {
    if (!isOpen || !chosenLocation || locationSource === "search") {
      setIsLookingUp(false);
      return;
    }
    const abort = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    setIsLookingUp(true);

    // With a rough GPS fix, show the street and city without a house number
    const approximate = locationSource === "current" && (userAccuracyRef.current ?? 0) > APPROXIMATE_ADDRESS_ACCURACY_M;

    const lookUp = (canRetry: boolean) =>
      reverseGeocode(chosenLocation[0], chosenLocation[1], abort.signal, { approximate })
        .then((address) => {
          if (address) setLookup({ point: chosenLocation, address });
          setIsLookingUp(false);
        })
        .catch(() => {
          if (abort.signal.aborted) return;
          if (canRetry) retryTimer = setTimeout(() => lookUp(false), ADDRESS_RETRY_DELAY_MS);
          else setIsLookingUp(false);
        });

    const timer = setTimeout(() => lookUp(true), ADDRESS_LOOKUP_DELAY_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(retryTimer);
      abort.abort();
    };
  }, [isOpen, chosenLocation, locationSource, userAccuracyRef]);

  const resolvedAddress = selection?.kind === "search" ? selection.address : lookup?.point === chosenLocation ? lookup.address : null;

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
    try {
      // Save the address only if it was really found (not the generic "current location" text)
      const benchId = await createItem({
        ...draft,
        address: resolvedAddress,
        lat: chosenLocation[0],
        lng: chosenLocation[1],
      });
      onPublished(benchId);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.publishFailed));
    }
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
    isResolvingAddress: isLookingUp && resolvedAddress === null,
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
