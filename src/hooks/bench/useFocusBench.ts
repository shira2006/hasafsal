import { useEffect } from "react";
import type { Item, LatLng } from "../../types";

/**
 * Brings a bench into view when its panel opens (or when another bench takes its place).
 * Panels are chosen by the URL, so this is how "tap a heart" or "open a shared link" moves the map there.
 */
export function useFocusBench(bench: Item | null, focusOn: (position: LatLng) => void) {
  const benchId = bench?.id;
  const lat = bench?.lat;
  const lng = bench?.lng;

  useEffect(() => {
    if (benchId !== undefined && lat !== undefined && lng !== undefined) focusOn([lat, lng]);
  }, [benchId, lat, lng, focusOn]);
}
