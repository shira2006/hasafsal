import type { Map as MapLibreMap } from "maplibre-gl";
import { MEDIA_QUERIES } from "../theme/breakpoints";
import type { LatLng } from "../types";

/**
 * Commands that move the map. Plain functions: pass the map (inside MapView it comes from `useMap()`).
 *
 * Every command first fires an `appmove` event ON THE MAP, so whoever listens (see useMapBounds) can tell a move made by
 * the app from the user dragging or zooming (the "loading benches" pill is only for the user's moves).
 */

/** Zoom used when centering on a point: a few streets around it */
export const CENTER_ZOOM = 15.2;
/** Focusing on a bench never zooms out below this */
const MIN_FOCUS_ZOOM = 15.6;
/** On mobile a sheet covers the lower part, so a focused point is placed this far above the middle */
const MOBILE_SHEET_SHIFT = 0.28;
/** On desktop the panel covers the right side: half of its width */
const DESKTOP_PANEL_SHIFT_PX = 210;

/** The map event fired just before the app moves the map. */
export const APP_MOVE_EVENT = "appmove";

/** Say that the move that follows is the app's. */
export function markAppMove(map: MapLibreMap) {
  map.fire(APP_MOVE_EVENT);
}

/** The map library counts longitude first. */
export const toLngLat = ([lat, lng]: LatLng): [number, number] => [lng, lat];

/** Move the map so `position` is visible next to the open panel. */
export function focusOnPoint(map: MapLibreMap, position: LatLng) {
  const isMobile = window.matchMedia(MEDIA_QUERIES.mobileLayout).matches;
  const offset: [number, number] = isMobile ? [0, -map.getContainer().clientHeight * MOBILE_SHEET_SHIFT] : [-DESKTOP_PANEL_SHIFT_PX, 0];
  markAppMove(map);
  map.easeTo({ center: toLngLat(position), zoom: Math.max(map.getZoom(), MIN_FOCUS_ZOOM), offset, duration: 600 });
}

/** Put `position` in the middle of the map. */
export function centerOnPoint(map: MapLibreMap, position: LatLng) {
  markAppMove(map);
  map.easeTo({ center: toLngLat(position), zoom: CENTER_ZOOM, duration: 600 });
}

/** The same at once, with no movement (the map is still behind the board). */
export function jumpToPoint(map: MapLibreMap, position: LatLng) {
  markAppMove(map);
  map.jumpTo({ center: toLngLat(position), zoom: CENTER_ZOOM });
}
