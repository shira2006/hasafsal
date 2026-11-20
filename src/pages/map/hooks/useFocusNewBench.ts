import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { useMatch } from "react-router";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { focusOnPoint } from "../../../lib/mapCommands";
import { ROUTES } from "../../../lib/routes";
import { useNewBenchPoint } from "../add/hooks/useNewBenchSpot";

/**
 * While the add sheet is open, brings the new bench's spot into view: when the sheet opens, when a searched address is
 * chosen, and when the user goes back to "current location". Not while the user drags or taps (a pick on the map):
 * the map must not jump under their finger. Use it inside <MapContainer>.
 */
export function useFocusNewBench() {
  const map = useMap();
  const isAddOpen = useMatch(ROUTES.add) !== null;
  const { point, pick } = useNewBenchPoint();
  const pointRef = useLatestRef(point);

  // Changes only when the spot should be focused again: a searched point, or "current" (null = a pick on the map)
  const focusKey = pick?.kind === "map" ? null : (pick?.point ?? "current");
  const hasPoint = point !== null;

  useEffect(() => {
    if (isAddOpen && focusKey !== null && hasPoint && pointRef.current) focusOnPoint(map, pointRef.current);
  }, [map, isAddOpen, focusKey, hasPoint, pointRef]);
}
