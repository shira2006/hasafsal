/**
 * Small invisible components that live inside <MapContainer> and talk to Leaflet through `useMap()`.
 * Each one does one job, so MapView itself stays a plain list of layers.
 */
import { useEffect } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import { rememberMapView } from "../../../lib/lastMapView";
import { markAppMove } from "../../../lib/mapCommands";

/** Zoom level at which a heart is drawn at normal size */
const NORMAL_PIN_ZOOM = 17;
const MIN_PIN_SCALE = 0.4;
const MAX_PIN_SCALE = 1.15;
const PIN_SCALE_PER_ZOOM_LEVEL = 0.15;

/** Remembers where the map looks after every move, so a map built later (after the About page) starts there. */
export function RememberView() {
  const map = useMap();
  useMapEvents({
    moveend: () => {
      const { lat, lng } = map.getCenter();
      rememberMapView({ center: [lat, lng], zoom: map.getZoom() });
    },
  });
  return null;
}

/** Scales the hearts with the zoom: 1 at zoom 17, smaller when zoomed out, a bit bigger when zoomed in. */
export function PinScaler() {
  const map = useMap();
  useEffect(() => {
    const apply = () => {
      const scale = Math.min(
        MAX_PIN_SCALE,
        Math.max(MIN_PIN_SCALE, 1 - (NORMAL_PIN_ZOOM - map.getZoom()) * PIN_SCALE_PER_ZOOM_LEVEL)
      );
      map.getContainer().style.setProperty("--pin-scale", String(scale));
    };
    apply();
    map.on("zoom", apply);
    return () => {
      map.off("zoom", apply);
    };
  }, [map]);
  return null;
}

/** When the map's size changes (e.g. the desktop side panel opens), tell Leaflet. */
export function ResizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      markAppMove();
      map.invalidateSize();
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
