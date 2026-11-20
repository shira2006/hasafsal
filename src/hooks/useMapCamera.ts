import { useCallback, useEffect, useRef } from "react";
import L from "leaflet";
import type { LatLng } from "../types";
import { MEDIA_QUERIES } from "../theme/breakpoints";
import { useLatestRef } from "./useLatestRef";

/** Zoom used when centering on the user */
const DEFAULT_ZOOM = 17;
/** Focusing on a point never zooms out below this */
const MIN_FOCUS_ZOOM = 16;
/** On mobile the bottom sheet covers the lower part, so a focused point is placed this far above the center */
const MOBILE_SHEET_SHIFT = 0.2;
/** How long an "app moved the map" mark waits for the move to happen before it is cleared */
const APP_MOVE_MARK_MS = 1000;

interface Options {
  userPosition: LatLng | null;
  /** Opened from a bench link: the map is already on that bench, so do not jump to the first GPS position */
  skipFirstCenter: boolean;
}

/**
 * Commands for the Leaflet map: `focusOn`, `fitToPoints`, `recenterOnUser`.
 * They are plain functions that move the map directly. A command sent before the map exists
 * (very early on startup) waits and runs as soon as the map is attached.
 *
 * It also tells the bench loader WHO moved the map: moves started here are marked "by the app",
 * so a drag or zoom by the user can be told apart (the loading pill is shown only for user moves).
 */
export function useMapCamera({ userPosition, skipFirstCenter }: Options) {
  const mapRef = useRef<L.Map | null>(null);
  const queuedCommandsRef = useRef<Array<(map: L.Map) => void>>([]);
  const appMoveFlagRef = useRef(false);
  const appMoveTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const userPositionRef = useLatestRef(userPosition);

  /** Mark that the NEXT map move was started by the app (the mark clears itself if no move happens). */
  const markAppMove = useCallback(() => {
    appMoveFlagRef.current = true;
    clearTimeout(appMoveTimerRef.current);
    appMoveTimerRef.current = setTimeout(() => {
      appMoveFlagRef.current = false;
    }, APP_MOVE_MARK_MS);
  }, []);

  /** Read and clear the mark: true if the move that just ended was started by the app. */
  const consumeAppMoveFlag = useCallback(() => {
    const wasByApp = appMoveFlagRef.current;
    appMoveFlagRef.current = false;
    return wasByApp;
  }, []);

  const withMap = useCallback((command: (map: L.Map) => void) => {
    if (mapRef.current) command(mapRef.current);
    else queuedCommandsRef.current.push(command);
  }, []);

  /** Pass to `<MapContainer ref={...}>`. Runs the commands that were waiting for the map. */
  const attachMap = useCallback((map: L.Map | null) => {
    mapRef.current = map;
    if (!map) return;
    for (const command of queuedCommandsRef.current.splice(0)) command(map);
  }, []);

  /** Move the map so `position` is in view (above the bottom sheet on mobile). */
  const focusOn = useCallback(
    (position: LatLng) => {
      withMap((map) => {
        const zoom = Math.max(map.getZoom(), MIN_FOCUS_ZOOM);
        const isMobile = window.matchMedia(MEDIA_QUERIES.mobileLayout).matches;
        const verticalShift = isMobile ? map.getSize().y * MOBILE_SHEET_SHIFT : 0;
        const target = map.unproject(map.project(position, zoom).add([0, verticalShift]), zoom);
        markAppMove();
        map.setView(target, zoom);
      });
    },
    [withMap, markAppMove]
  );

  /** Zoom so all these points are visible (for example: me and the nearest bench). */
  const fitToPoints = useCallback(
    (points: LatLng[]) => {
      withMap((map) => {
        markAppMove();
        map.fitBounds(L.latLngBounds(points), { padding: [70, 70], maxZoom: DEFAULT_ZOOM });
      });
    },
    [withMap, markAppMove]
  );

  /** Center the map on the user's position (the "my location" button). */
  const recenterOnUser = useCallback(() => {
    const position = userPositionRef.current;
    if (!position) return;
    withMap((map) => {
      markAppMove();
      map.setView(position, DEFAULT_ZOOM);
    });
  }, [userPositionRef, withMap, markAppMove]);

  // Center on the user once, when the first position arrives
  const didCenterOnFirstFixRef = useRef(false);
  useEffect(() => {
    if (!userPosition || didCenterOnFirstFixRef.current) return;
    didCenterOnFirstFixRef.current = true;
    if (skipFirstCenter) return;
    withMap((map) => {
      markAppMove();
      map.setView(userPosition, DEFAULT_ZOOM);
    });
  }, [userPosition, skipFirstCenter, withMap, markAppMove]);

  return { attachMap, markAppMove, consumeAppMoveFlag, focusOn, fitToPoints, recenterOnUser };
}

export type MapCamera = ReturnType<typeof useMapCamera>;
