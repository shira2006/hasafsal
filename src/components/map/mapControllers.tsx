/**
 * Small invisible components that live inside <MapContainer> and talk to Leaflet through `useMap()`.
 * Each one does one job, so MapView itself stays a plain list of layers.
 */
import { useEffect, useRef, type MutableRefObject } from "react";
import L from "leaflet";
import { useMap, useMapEvents } from "react-leaflet";
import type { Bounds, LatLng } from "../../types";
import type { FitRequest, FocusRequest } from "../../hooks/useMapCamera";

const DEFAULT_ZOOM = 17;
const MIN_FOCUS_ZOOM = 16;

/** Reports the visible bounds after every move. `movedByApp` = the app moved the map (not a user drag/zoom). */
export function BoundsReporter({
  onBoundsChange,
  appMoveFlagRef,
}: {
  onBoundsChange: (bounds: Bounds, movedByApp: boolean) => void;
  appMoveFlagRef: MutableRefObject<boolean>;
}) {
  const map = useMap();
  const report = () => {
    const bounds = map.getBounds();
    const movedByApp = appMoveFlagRef.current;
    appMoveFlagRef.current = false;
    onBoundsChange({ south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast() }, movedByApp);
  };
  useMapEvents({ moveend: report });
  useEffect(report, []); // eslint-disable-line react-hooks/exhaustive-deps -- report once on mount
  return null;
}

/** Scales the hearts with the zoom: 1 at zoom 17, smaller when zoomed out, a bit bigger when zoomed in. */
export function PinScaler() {
  const map = useMap();
  const apply = () => {
    const scale = Math.min(1.15, Math.max(0.4, 1 - (DEFAULT_ZOOM - map.getZoom()) * 0.15));
    map.getContainer().style.setProperty("--pin-scale", String(scale));
  };
  useMapEvents({ zoom: apply });
  useEffect(apply, []); // eslint-disable-line react-hooks/exhaustive-deps -- apply once on mount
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

/** Zooms so all requested points are visible (me and the nearest bench). */
export function FitController({ fitRequest, markAppMove }: { fitRequest: FitRequest | null; markAppMove: () => void }) {
  const map = useMap();
  useEffect(() => {
    if (!fitRequest) return;
    markAppMove();
    map.fitBounds(L.latLngBounds(fitRequest.points), { padding: [70, 70], maxZoom: DEFAULT_ZOOM });
  }, [fitRequest?.requestId]); // eslint-disable-line react-hooks/exhaustive-deps -- only on a new request
  return null;
}

/**
 * Moves the map so a point is visible: a selected bench, a search result or the new bench pin.
 * On mobile the bottom sheet covers the lower part, so the point is placed above the map's center.
 */
export function FocusController({ focusRequest, markAppMove }: { focusRequest: FocusRequest | null; markAppMove: () => void }) {
  const map = useMap();
  useEffect(() => {
    if (!focusRequest) return;
    const zoom = Math.max(map.getZoom(), MIN_FOCUS_ZOOM);
    const isMobile = window.matchMedia("(max-width: 899px)").matches;
    const verticalShift = isMobile ? map.getSize().y * 0.2 : 0;
    const target = map.unproject(map.project(focusRequest.position, zoom).add([0, verticalShift]), zoom);
    markAppMove();
    map.setView(target, zoom);
  }, [focusRequest?.requestId]); // eslint-disable-line react-hooks/exhaustive-deps -- only on a new request
  return null;
}

/**
 * Centers on the user once, when the first position arrives (unless the app was opened from a bench link,
 * where the map is already on that bench), and again every time the "my location" button is pressed.
 */
export function RecenterController({
  userPosition,
  recenterRequestId,
  skipFirstCenter,
  markAppMove,
}: {
  userPosition: LatLng | null;
  recenterRequestId: number;
  skipFirstCenter: boolean;
  markAppMove: () => void;
}) {
  const map = useMap();
  const isFirstPositionRef = useRef(true);

  useEffect(() => {
    if (!userPosition || !isFirstPositionRef.current) return;
    isFirstPositionRef.current = false;
    if (skipFirstCenter) return;
    markAppMove();
    map.setView(userPosition, DEFAULT_ZOOM);
  }, [userPosition, map]); // eslint-disable-line react-hooks/exhaustive-deps -- only the first position matters

  useEffect(() => {
    if (!recenterRequestId || !userPosition) return;
    markAppMove();
    map.setView(userPosition, DEFAULT_ZOOM);
  }, [recenterRequestId]); // eslint-disable-line react-hooks/exhaustive-deps -- only on a new request

  return null;
}
