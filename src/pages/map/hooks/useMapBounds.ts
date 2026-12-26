import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { APP_MOVE_EVENT } from "../../../lib/mapCommands";
import { useMap } from "../../../stores/mapStore";
import type { Bounds } from "../../../types";

/** A move that ends this soon after the app announced one is the app's. */
const APP_MOVE_WINDOW_MS = 1200;

/** The part of the world the map shows right now, and who moved it. */
interface MapBounds {
  bounds: Bounds;
  zoom: number;
  /** The last move was started by the app (opening a bench, recentering...), not by the user dragging or zooming */
  movedByApp: boolean;
}

function readView(map: MapLibreMap) {
  const bounds = map.getBounds();
  return {
    bounds: { south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast() },
    zoom: map.getZoom(),
  };
}

/** The visible bounds and zoom of the map, updated after every move. Use it under MapView. */
export function useMapBounds(): MapBounds {
  const map = useMap();
  const [state, setState] = useState<MapBounds>(() => ({ ...readView(map), movedByApp: false }));
  const appMoveAtRef = useRef(0);

  useEffect(() => {
    const onAppMove = () => {
      appMoveAtRef.current = Date.now();
    };
    const onMoveEnd = () => setState({ ...readView(map), movedByApp: Date.now() - appMoveAtRef.current < APP_MOVE_WINDOW_MS });
    map.on(APP_MOVE_EVENT, onAppMove);
    map.on("moveend", onMoveEnd);
    return () => {
      map.off(APP_MOVE_EVENT, onAppMove);
      map.off("moveend", onMoveEnd);
    };
  }, [map]);
  return state;
}
