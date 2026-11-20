import { useEffect } from "react";
import { useMap } from "react-leaflet";

/** Zoom level at which a heart is drawn at normal size */
const NORMAL_PIN_ZOOM = 17;
const MIN_PIN_SCALE = 0.4;
const MAX_PIN_SCALE = 1.15;
const PIN_SCALE_PER_ZOOM_LEVEL = 0.15;

/**
 * Scales the hearts with the zoom: 1 at zoom 17, smaller when zoomed out, a bit bigger when zoomed in.
 * It sets the CSS variable `--pin-scale` on the map (the pins' CSS reads it). Use it inside <MapContainer>.
 */
export function usePinScale() {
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
}
