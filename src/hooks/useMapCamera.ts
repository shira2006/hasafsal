import { useCallback, useState } from "react";
import type { LatLng } from "../types";

/**
 * Camera commands for the map. Each request carries an increasing `requestId`,
 * so asking twice for the same position still moves the map the second time.
 */
export interface FocusRequest {
  position: LatLng;
  requestId: number;
}

/** Zoom the map so all these points are visible (for example: me and the nearest bench). */
export interface FitRequest {
  points: LatLng[];
  requestId: number;
}

export function useMapCamera() {
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const [fitRequest, setFitRequest] = useState<FitRequest | null>(null);
  const [recenterRequestId, setRecenterRequestId] = useState(0);

  /** Move the map so `position` is in view (above the bottom sheet on mobile). */
  const focusOn = useCallback((position: LatLng) => {
    setFocusRequest((previous) => ({ position, requestId: (previous?.requestId ?? 0) + 1 }));
  }, []);

  const fitToPoints = useCallback((points: LatLng[]) => {
    setFitRequest((previous) => ({ points, requestId: (previous?.requestId ?? 0) + 1 }));
  }, []);

  /** Center the map on the user's position. */
  const recenterOnUser = useCallback(() => setRecenterRequestId((id) => id + 1), []);

  return { focusRequest, fitRequest, recenterRequestId, focusOn, fitToPoints, recenterOnUser };
}
