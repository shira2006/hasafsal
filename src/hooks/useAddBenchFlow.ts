import { useCallback, useEffect, useState } from "react";
import { createItem } from "../lib/items";
import { geocode, reverseGeocode } from "../lib/geocode";
import { distanceMeters } from "../lib/geo";
import { friendlyError } from "../lib/errors";
import { MESSAGES } from "../lib/messages";
import type { BenchDraft, Bounds, LatLng, LocationSource } from "../types";
import { useLatestRef } from "./useLatestRef";
import { useToasts } from "./useToasts";

/** Wait after the pin stops moving before looking up its address (one request at a time, Nominatim rules). */
const ADDRESS_LOOKUP_DELAY_MS = 500;
const ADDRESS_RETRY_DELAY_MS = 2000;
/** Above this GPS accuracy we show street + city only: the house number could belong to another building. */
const APPROXIMATE_ADDRESS_ACCURACY_M = 30;
/** "Current location" keeps following the GPS while it moves more than this (the first fix is often rough). */
const FOLLOW_GPS_MIN_MOVE_M = 15;

interface Options {
  /** The add sheet is the open panel. Everything here is idle (and hidden) while it is closed. */
  isOpen: boolean;
  userPosition: LatLng | null;
  userAccuracyMeters: number | null;
  visibleBounds: Bounds | null;
  focusOn: (position: LatLng) => void;
  /** The new bench was saved. */
  onPublished: (benchId: string) => void;
}

const centerOf = (bounds: Bounds): LatLng => [(bounds.south + bounds.north) / 2, (bounds.west + bounds.east) / 2];

/**
 * The "add a bench" flow: where the new bench is, its address, and publishing it.
 * The location starts at the user's current position; it can be changed by typing an address
 * or by placing the pin on the map. Whether the sheet is open is decided by the caller (`isOpen`).
 */
export function useAddBenchFlow({ isOpen, userPosition, userAccuracyMeters, visibleBounds, focusOn, onPublished }: Options) {
  const toast = useToasts();
  const [chosenLocation, setChosenLocation] = useState<LatLng | null>(null);
  const [locationSource, setLocationSource] = useState<LocationSource>("map");
  /** The real street address of the chosen location, once known. */
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const [isLookingUpAddress, setIsLookingUpAddress] = useState(false);
  /** Placing mode: the user drags the heart (or taps the map) to set the exact spot. */
  const [isPlacingState, setIsPlacingOnMap] = useState(false);

  const userAccuracyRef = useLatestRef(userAccuracyMeters);
  const visibleBoundsRef = useLatestRef(visibleBounds);

  /**
   * Start a new add flow at the user's position (or the map center). Returns false if there is no position at all,
   * and then the sheet should not open.
   */
  function open(): boolean {
    const startLocation = userPosition ?? (visibleBounds ? centerOf(visibleBounds) : null);
    if (!startLocation) return false;
    setChosenLocation(startLocation);
    setLocationSource(userPosition ? "current" : "map");
    setResolvedAddress(null);
    setIsPlacingOnMap(false);
    focusOn(startLocation);
    return true;
  }

  /** The pin was dragged or the map was tapped. */
  const moveToMapPoint = useCallback((point: LatLng) => {
    setChosenLocation(point);
    setLocationSource("map");
    setResolvedAddress(null);
  }, []);

  /** Search a typed address. Returns false if nothing was found. */
  async function searchAddress(query: string): Promise<boolean> {
    const result = await geocode(query, visibleBoundsRef.current);
    if (!result) return false;
    const point: LatLng = [result.lat, result.lng];
    setChosenLocation(point);
    setLocationSource("search");
    setResolvedAddress(result.label);
    focusOn(point);
    return true;
  }

  function switchToCurrentLocation() {
    if (!userPosition) return;
    // Already on the current location: keep the address we already found
    if (locationSource !== "current") setResolvedAddress(null);
    setChosenLocation(userPosition);
    setLocationSource("current");
    focusOn(userPosition);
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

  // Look up the real address of the chosen location (debounced, one request at a time, one retry)
  useEffect(() => {
    if (!isOpen || !chosenLocation || locationSource === "search") {
      setIsLookingUpAddress(false);
      return;
    }
    const abort = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    setIsLookingUpAddress(true);

    // With a rough GPS fix, show the street and city without a house number
    const approximate = locationSource === "current" && (userAccuracyRef.current ?? 0) > APPROXIMATE_ADDRESS_ACCURACY_M;

    const lookUp = (canRetry: boolean) =>
      reverseGeocode(chosenLocation[0], chosenLocation[1], abort.signal, { approximate })
        .then((address) => {
          if (address) setResolvedAddress(address);
          setIsLookingUpAddress(false);
        })
        .catch(() => {
          if (abort.signal.aborted) return;
          if (canRetry) retryTimer = setTimeout(() => lookUp(false), ADDRESS_RETRY_DELAY_MS);
          else setIsLookingUpAddress(false);
        });

    const timer = setTimeout(() => lookUp(true), ADDRESS_LOOKUP_DELAY_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(retryTimer);
      abort.abort();
    };
  }, [isOpen, chosenLocation, locationSource, userAccuracyRef]);

  // "Current location" keeps following the GPS: the first fix (mostly on desktop) is often rough and improves later
  useEffect(() => {
    if (isOpen && chosenLocation && userPosition && locationSource === "current" && distanceMeters(chosenLocation, userPosition) > FOLLOW_GPS_MIN_MOVE_M) {
      setChosenLocation(userPosition);
    }
  }, [isOpen, userPosition, chosenLocation, locationSource]);

  const locationLabel = resolvedAddress ?? (locationSource === "current" ? MESSAGES.currentLocationLabel : MESSAGES.mapLocationLabel);

  /** Dev-only line under the location field: pin and GPS coordinates. */
  const debugInfo = chosenLocation
    ? `pin ${chosenLocation[0].toFixed(5)}, ${chosenLocation[1].toFixed(5)} | gps ${
        userPosition ? `${userPosition[0].toFixed(5)}, ${userPosition[1].toFixed(5)}` : "none"
      } ±${Math.round(userAccuracyMeters ?? 0)}m | source: ${locationSource}`
    : "";

  return {
    /** Where the new bench will be; null while the add sheet is closed (so the map shows no new-bench pin). */
    chosenLocation: isOpen ? chosenLocation : null,
    locationSource,
    locationLabel,
    isResolvingAddress: isLookingUpAddress && resolvedAddress === null,
    isPlacingOnMap: isOpen && isPlacingState,
    setIsPlacingOnMap,
    debugInfo,
    open,
    moveToMapPoint,
    searchAddress,
    switchToCurrentLocation,
    publish,
  };
}
