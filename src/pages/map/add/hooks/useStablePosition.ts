import { useEffect, useState } from "react";
import { distanceMeters } from "../../../../lib/geo";
import type { LatLng } from "../../../../types";

/**
 * A GPS position that only changes when you really moved.
 * The GPS reports a slightly different position every few seconds even when you stand still; anything that reacts
 * to the position (like looking up an address, which asks an external service) would fire again and again.
 * This returns the last position, and switches to the new one only after it moved more than `minMoveMeters`.
 */
export function useStablePosition(position: LatLng | null, minMoveMeters: number): LatLng | null {
  const [stablePosition, setStablePosition] = useState<LatLng | null>(position);

  useEffect(() => {
    if (!position) return;
    setStablePosition((previous) => (previous && distanceMeters(previous, position) <= minMoveMeters ? previous : position));
  }, [position, minMoveMeters]);

  return stablePosition;
}
