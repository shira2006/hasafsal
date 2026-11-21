import { useEffect } from "react";
import { create } from "zustand";
import { distanceMeters } from "../lib/geo";
import { MESSAGES } from "../lib/messages";
import { toast } from "../lib/toast";
import type { LatLng } from "../types";

/** The anchor follows the GPS, but only after you moved more than this (the GPS jitters while you stand still). */
const ANCHOR_MIN_MOVE_M = 15;

/**
 * Where the user is, from the phone's GPS. ONE source that any component reads directly:
 *   const position = useUserPosition();
 * It is kept in a store (not in a component), so it survives screens coming and going and nothing has to pass it down.
 * Something must be watching the GPS for it to update: call `useWatchUserLocation()` once, in the map.
 */
interface UserLocationState {
  /** The user's position, or null until the first GPS fix (or if location is denied) */
  position: LatLng | null;
  /**
   * The position, but steady: it changes only when the user really moved. Anything that reacts to the position by
   * asking an external service (like looking up an address) uses this, so it does not fire again and again.
   */
  anchor: LatLng | null;
  /** Radius of uncertainty of the position, in meters */
  accuracyMeters: number | null;
}

export const useUserLocationStore = create<UserLocationState>(() => ({ position: null, anchor: null, accuracyMeters: null }));

export const useUserPosition = () => useUserLocationStore((state) => state.position);
export const useUserAnchor = () => useUserLocationStore((state) => state.anchor);
export const useUserAccuracy = () => useUserLocationStore((state) => state.accuracyMeters);

/** A new GPS fix arrived. */
function applyFix(position: LatLng, accuracyMeters: number) {
  useUserLocationStore.setState((state) => ({
    position,
    accuracyMeters,
    anchor: state.anchor && distanceMeters(state.anchor, position) <= ANCHOR_MIN_MOVE_M ? state.anchor : position,
  }));
}

/** Reads a fake position from `?mockLoc=lat,lng[,accuracy]` (dev builds only), so we can test without GPS. */
function readMockLocation(): { position: LatLng; accuracyMeters: number } | null {
  if (!import.meta.env.DEV) return null;
  const parts = new URLSearchParams(location.search).get("mockLoc")?.split(",").map(Number);
  if (!parts || parts.length < 2 || !parts.every(Number.isFinite)) return null;
  return { position: [parts[0], parts[1]], accuracyMeters: parts[2] ?? 5 };
}

/** Watches the GPS while the calling component is on screen, and keeps the store up to date. */
export function useWatchUserLocation() {
  useEffect(() => {
    const mock = readMockLocation();
    if (mock) {
      applyFix(mock.position, mock.accuracyMeters);
      return;
    }
    if (!("geolocation" in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (fix) => applyFix([fix.coords.latitude, fix.coords.longitude], fix.coords.accuracy),
      () => toast.info(MESSAGES.noLocationAccess),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);
}
