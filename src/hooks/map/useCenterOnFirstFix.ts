import { useEffect, useRef } from "react";
import type { LatLng } from "../../types";

/**
 * Centers the map on the user ONCE, when the first GPS position arrives.
 * `skip`: do not center (the app was opened on a specific bench, and the map is already there).
 */
export function useCenterOnFirstFix(centerOn: (position: LatLng) => void, userPosition: LatLng | null, skip: boolean) {
  const didCenterRef = useRef(false);

  useEffect(() => {
    if (!userPosition || didCenterRef.current) return;
    didCenterRef.current = true;
    if (!skip) centerOn(userPosition);
  }, [userPosition, skip, centerOn]);
}
