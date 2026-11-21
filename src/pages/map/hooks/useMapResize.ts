import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { markAppMove } from "../../../lib/mapCommands";

/**
 * When the map's box changes size (for example the desktop side panel opens), tell Leaflet.
 * The move that follows is the app's, not the user's. Use it inside <MapContainer>.
 */
export function useMapResize() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      markAppMove(map);
      map.invalidateSize();
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
}
