/**
 * Small invisible components that live inside <MapContainer> and talk to Leaflet through `useMap()`.
 * Each one does one job, so MapView itself stays a plain list of layers.
 * (Moving the map on command is not here: that is the useMapCamera hook.)
 */
import { useCallback, useEffect } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import type { Bounds, LatLng } from "../../types";

/** Zoom level at which a heart is drawn at normal size */
const NORMAL_PIN_ZOOM = 17;
const MIN_PIN_SCALE = 0.4;
const MAX_PIN_SCALE = 1.15;
const PIN_SCALE_PER_ZOOM_LEVEL = 0.15;

/** Reports the visible bounds on mount and after every move. `movedByApp` tells app moves from user drags/zooms. */
export function BoundsReporter({
  onBoundsChange,
  consumeAppMoveFlag,
}: {
  onBoundsChange: (bounds: Bounds, movedByApp: boolean) => void;
  consumeAppMoveFlag: () => boolean;
}) {
  const map = useMap();
  const report = useCallback(() => {
    const bounds = map.getBounds();
    onBoundsChange(
      { south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast() },
      consumeAppMoveFlag()
    );
  }, [map, onBoundsChange, consumeAppMoveFlag]);

  useMapEvents({ moveend: report });
  useEffect(report, [report]);
  return null;
}

/** Scales the hearts with the zoom: 1 at zoom 17, smaller when zoomed out, a bit bigger when zoomed in. */
export function PinScaler() {
  const map = useMap();
  const apply = useCallback(() => {
    const scale = Math.min(
      MAX_PIN_SCALE,
      Math.max(MIN_PIN_SCALE, 1 - (NORMAL_PIN_ZOOM - map.getZoom()) * PIN_SCALE_PER_ZOOM_LEVEL)
    );
    map.getContainer().style.setProperty("--pin-scale", String(scale));
  }, [map]);

  useMapEvents({ zoom: apply });
  useEffect(apply, [apply]);
  return null;
}

/** While placing the new bench, tapping the map also moves the heart there. */
export function TapToPlace({ isActive, onPlace }: { isActive: boolean; onPlace: (point: LatLng) => void }) {
  useMapEvents({
    click: (event) => {
      if (isActive) onPlace([event.latlng.lat, event.latlng.lng]);
    },
  });
  return null;
}

/** When the map's size changes (e.g. the desktop side panel opens), tell Leaflet. */
export function ResizeWatcher({ markAppMove }: { markAppMove: () => void }) {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      markAppMove();
      map.invalidateSize();
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, markAppMove]);
  return null;
}
