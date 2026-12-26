import { useEffect, useRef } from "react";
import { jumpToPoint } from "../../../lib/mapCommands";
import { useMap } from "../../../stores/mapStore";
import { useOrigin } from "../../../stores/userLocationStore";

/**
 * Once, as soon as we know where the user is: the map looks there.
 * `mapHasItsPlace`: the URL already said where to look (a copied link), so the map stays where it is.
 */
export function useStartAtUser(mapHasItsPlace: boolean) {
  const map = useMap();
  const origin = useOrigin();
  const isDoneRef = useRef(mapHasItsPlace);

  // The user already moved the map themselves: a late GPS fix must not pull it away
  useEffect(() => {
    const markDone = () => {
      isDoneRef.current = true;
    };
    const touches = ["mousedown", "touchstart", "wheel"] as const;
    for (const touch of touches) map.on(touch, markDone);
    return () => {
      for (const touch of touches) map.off(touch, markDone);
    };
  }, [map]);

  useEffect(() => {
    if (!origin || isDoneRef.current) return;
    isDoneRef.current = true;
    jumpToPoint(map, origin);
  }, [map, origin]);
}
