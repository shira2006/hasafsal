import L from "leaflet";
import { MEDIA_QUERIES } from "../theme/breakpoints";
import type { LatLng } from "../types";

/**
 * Commands that move the Leaflet map. Plain functions: pass the map (components inside <MapContainer> get it from
 * react-leaflet's `useMap()`), so there is nothing to attach, queue or thread through the app.
 *
 * Every command first fires an `appmove` event ON THE MAP, so whoever listens (see useMapBounds) can tell a move made by
 * the app from the user dragging or zooming (the "loading benches" pill is only for the user's moves).
 */

/** Zoom used when centering on a point */
export const CENTER_ZOOM = 17;
/** Focusing on a point never zooms out below this */
const MIN_FOCUS_ZOOM = 16;
/** On mobile the bottom sheet covers the lower part, so a focused point is placed this far above the center */
const MOBILE_SHEET_SHIFT = 0.2;

/** The map event fired just before the app moves the map. */
export const APP_MOVE_EVENT = "appmove";

/** Say that the move that follows is the app's. */
export function markAppMove(map: L.Map) {
  map.fire(APP_MOVE_EVENT);
}

/** Move the map so `position` is in view (above the bottom sheet on mobile). */
export function focusOnPoint(map: L.Map, position: LatLng) {
  const zoom = Math.max(map.getZoom(), MIN_FOCUS_ZOOM);
  const isMobile = window.matchMedia(MEDIA_QUERIES.mobileLayout).matches;
  const verticalShift = isMobile ? map.getSize().y * MOBILE_SHEET_SHIFT : 0;
  const target = map.unproject(map.project(position, zoom).add([0, verticalShift]), zoom);
  markAppMove(map);
  map.setView(target, zoom);
}

/** Zoom so all these points are visible (for example: me and the nearest bench). */
export function fitToPoints(map: L.Map, points: LatLng[]) {
  markAppMove(map);
  map.fitBounds(L.latLngBounds(points), { padding: [70, 70], maxZoom: CENTER_ZOOM });
}

/** Put `position` exactly in the middle of the map (the "my location" button). */
export function centerOnPoint(map: L.Map, position: LatLng) {
  markAppMove(map);
  map.setView(position, CENTER_ZOOM);
}
