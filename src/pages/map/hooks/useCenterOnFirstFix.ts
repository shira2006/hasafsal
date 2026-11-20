import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { centerOnPoint } from "../../../lib/mapCommands";
import { useUserPosition } from "../../../stores/userLocationStore";

/**
 * Centers the map on the user ONCE, when the first GPS position arrives. Use it inside <MapContainer>.
 * `skip`: do not center (the app was opened on a specific bench, or the map restored where it was looking).
 */
export function useCenterOnFirstFix(skip: boolean) {
  const map = useMap();
  const userPosition = useUserPosition();
  const didCenterRef = useRef(false);

  useEffect(() => {
    if (!userPosition || didCenterRef.current) return;
    didCenterRef.current = true;
    if (!skip) centerOnPoint(map, userPosition);
  }, [map, userPosition, skip]);
}
