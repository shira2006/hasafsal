import { useCallback, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { boundsCenter } from "../../lib/geo";
import { recallMapView, rememberMapView } from "../../lib/lastMapView";
import type { Bounds, LatLng, MapMove } from "../../types";
import { MEDIA_QUERIES } from "../../theme/breakpoints";

/** Zoom used when centering on a point */
const DEFAULT_ZOOM = 17;
/** Focusing on a point never zooms out below this */
const MIN_FOCUS_ZOOM = 16;
/** On mobile the bottom sheet covers the lower part, so a focused point is placed this far above the center */
const MOBILE_SHEET_SHIFT = 0.2;
/** How long an "app moved the map" mark waits for the move to happen before it is cleared */
const APP_MOVE_MARK_MS = 1000;

/** The part of the world the map shows right now, and who moved it. */
interface ViewportState {
  bounds: Bounds;
  /** The last move was started by the app (tapping a heart, recentering...), not by the user dragging or zooming */
  movedByApp: boolean;
}

/**
 * The map's viewport: what part of the map is visible (it updates after every move), and commands to move it.
 * ("Viewport" like a window onto the map. It has nothing to do with the phone's photo camera.)
 *
 * - State: `bounds`, `center`, `movedByApp`, and `initialView` (where the map was looking last time it was on screen)
 * - Commands: `focusOn`, `fitToPoints`, `centerOn`. They move Leaflet directly; a command sent before the map exists
 *   (very early on startup) waits and runs as soon as the map is attached.
 * - The map calls `attachMap` once and `reportMove` after every move. Every move is also remembered (lib/lastMapView),
 *   so a map built later (after visiting another page) starts where this one was.
 *
 * It knows nothing about the user's GPS position or about benches: other hooks combine it with those.
 */
export function useMapViewport() {
  const [state, setState] = useState<ViewportState | null>(null);
  const [initialView] = useState(recallMapView);
  const mapRef = useRef<L.Map | null>(null);
  const queuedCommandsRef = useRef<Array<(map: L.Map) => void>>([]);
  const appMoveFlagRef = useRef(false);
  const appMoveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  /** Mark that the NEXT map move was started by the app (the mark clears itself if no move happens). */
  const markAppMove = useCallback(() => {
    appMoveFlagRef.current = true;
    clearTimeout(appMoveTimerRef.current);
    appMoveTimerRef.current = setTimeout(() => {
      appMoveFlagRef.current = false;
    }, APP_MOVE_MARK_MS);
  }, []);

  /** The map calls this after every move. */
  const reportMove = useCallback(({ bounds, center, zoom }: MapMove) => {
    const movedByApp = appMoveFlagRef.current;
    appMoveFlagRef.current = false;
    setState({ bounds, movedByApp });
    rememberMapView({ center, zoom });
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

  /** Put `position` exactly in the middle of the map (the "my location" button). */
  const centerOn = useCallback(
    (position: LatLng) => {
      withMap((map) => {
        markAppMove();
        map.setView(position, DEFAULT_ZOOM);
      });
    },
    [withMap, markAppMove]
  );

  const bounds = state?.bounds ?? null;
  // Same array while the bounds are the same, so it is safe to use as a dependency
  const center = useMemo(() => (bounds ? boundsCenter(bounds) : null), [bounds]);

  return {
    bounds,
    center,
    movedByApp: state?.movedByApp ?? false,
    /** Where the map was looking the last time it was on screen (null the first time) */
    initialView,
    attachMap,
    markAppMove,
    reportMove,
    focusOn,
    fitToPoints,
    centerOn,
  };
}

export type MapViewport = ReturnType<typeof useMapViewport>;
