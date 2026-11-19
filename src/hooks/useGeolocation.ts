import { useEffect, useState } from "react";
import type { LatLng } from "../types";
import { useLatestRef } from "./useLatestRef";

/** Toast text when location access is denied or unavailable. */
export const NO_LOCATION_MESSAGE = "אין גישה למיקום. אשרו מיקום בדפדפן";

interface GeolocationState {
  /** The user's current position, or null until the first GPS fix. */
  position: LatLng | null;
  /** Radius of uncertainty of the position, in meters. */
  accuracyMeters: number | null;
}

/** Reads a fake position from `?mockLoc=lat,lng[,accuracy]` (dev builds only), so we can test without GPS. */
function readMockLocation(): GeolocationState | null {
  if (!import.meta.env.DEV) return null;
  const parts = new URLSearchParams(location.search).get("mockLoc")?.split(",").map(Number);
  if (!parts || parts.length < 2 || !parts.every(Number.isFinite)) return null;
  return { position: [parts[0], parts[1]], accuracyMeters: parts[2] ?? 5 };
}

/** Watches the user's live position. `onPermissionError` is called if location access fails. */
export function useGeolocation(onPermissionError: () => void): GeolocationState {
  const [state, setState] = useState<GeolocationState>({ position: null, accuracyMeters: null });
  const onErrorRef = useLatestRef(onPermissionError);

  useEffect(() => {
    const mock = readMockLocation();
    if (mock) {
      setState(mock);
      return;
    }
    if (!("geolocation" in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (fix) => setState({ position: [fix.coords.latitude, fix.coords.longitude], accuracyMeters: fix.coords.accuracy }),
      () => onErrorRef.current(),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [onErrorRef]);

  return state;
}
