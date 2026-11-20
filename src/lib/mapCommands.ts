import L from "leaflet";
import { MEDIA_QUERIES } from "../theme/breakpoints";
import type { LatLng } from "../types";

/**
 * Commands that move the Leaflet map. Plain functions: pass the map (components inside <MapContainer> get it from
 * react-leaflet's `useMap()`), so there is nothing to attach, queue or thread through the app.
 *
 * Every command marks the move as "made by the app", so the loader can tell it from the user dragging or zooming
 * (the "loading benches" pill is only for the user's moves).
 */

/** Zoom used when centering on a point */
const DEFAULT_ZOOM = 17;
/** Focusing on a point never zooms out below this */
const MIN_FOCUS_ZOOM = 16;
/** On mobile the bottom sheet covers the lower part, so a focused point is placed this far above the center */
const MOBILE_SHEET_SHIFT = 0.2;
/** How long an "app moved the map" mark waits for the move to happen before it is cleared */
const APP_MOVE_MARK_MS = 1000;

let appMoveFlag = false;
let appMoveTimer: ReturnType<typeof setTimeout> | undefined;

/** Mark that the NEXT map move was started by the app (the mark clears itself if no move happens). */
export function markAppMove() {
  appMoveFlag = true;
  clearTimeout(appMoveTimer);
  appMoveTimer = setTimeout(() => {
    appMoveFlag = false;
  }, APP_MOVE_MARK_MS);
}

/** Read and clear the mark: true if the move that just ended was started by the app. */
export function consumeAppMove(): boolean {
  const wasByApp = appMoveFlag;
  appMoveFlag = false;
  return wasByApp;
}

/** Move the map so `position` is in view (above the bottom sheet on mobile). */
export function focusOnPoint(map: L.Map, position: LatLng) {
  const zoom = Math.max(map.getZoom(), MIN_FOCUS_ZOOM);
  const isMobile = window.matchMedia(MEDIA_QUERIES.mobileLayout).matches;
  const verticalShift = isMobile ? map.getSize().y * MOBILE_SHEET_SHIFT : 0;
  const target = map.unproject(map.project(position, zoom).add([0, verticalShift]), zoom);
  markAppMove();
  map.setView(target, zoom);
}

/** Zoom so all these points are visible (for example: me and the nearest bench). */
export function fitToPoints(map: L.Map, points: LatLng[]) {
  markAppMove();
  map.fitBounds(L.latLngBounds(points), { padding: [70, 70], maxZoom: DEFAULT_ZOOM });
}

/** Put `position` exactly in the middle of the map (the "my location" button). */
export function centerOnPoint(map: L.Map, position: LatLng) {
  markAppMove();
  map.setView(position, DEFAULT_ZOOM);
}
