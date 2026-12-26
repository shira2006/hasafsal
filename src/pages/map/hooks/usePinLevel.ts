import { useEffect } from "react";
import { pinLevel } from "../../../lib/pins";
import { useMap } from "../../../stores/mapStore";

/** Writes how close the map is (`data-level="far|middle|near"`) on the map's element; the pins' CSS reads it. */
export function usePinLevel() {
  const map = useMap();
  useEffect(() => {
    const apply = () => {
      map.getContainer().dataset.level = pinLevel(map.getZoom());
    };
    apply();
    map.on("zoom", apply);
    return () => {
      map.off("zoom", apply);
    };
  }, [map]);
}
