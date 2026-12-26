import type L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { useMap } from "react-leaflet";
import { APP_MOVE_EVENT } from "../../../lib/mapCommands";
import type { Bounds } from "../../../types";

/** A move that ends this soon after the app announced one is the app's. */
const APP_MOVE_WINDOW_MS = 1000;

/** The part of the world the map shows right now, and who moved it. */
interface MapBounds {
  bounds: Bounds;
  /** The last move was started by the app (tapping a heart, recentering...), not by the user dragging or zooming */
  movedByApp: boolean;
}

function readBounds(map: L.Map): Bounds {
  const bounds = map.getBounds();
  return { south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast() };
}

/**
 * The visible bounds of the map, updated after every move. Use it inside <MapContainer>.
 * (Derived from Leaflet itself: the map is the one source of truth, nothing else keeps a copy.)
 * The map commands announce their moves with an event on the map (see lib/mapCommands.ts); this listens to it.
 */
export function useMapBounds(): MapBounds {
  const map = useMap();
  const [state, setState] = useState<MapBounds>(() => ({ bounds: readBounds(map), movedByApp: false }));
  const appMoveAtRef = useRef(0);

  // Listeners that stay for the life of the map. (react-leaflet's `useMapEvents` removes and re-adds its listeners on
  // every render, and a move made by another hook in that same moment would be missed.)
  useEffect(() => {
    const onAppMove = () => {
      appMoveAtRef.current = Date.now();
    };
    const onMoveEnd = () =>
      setState({ bounds: readBounds(map), movedByApp: Date.now() - appMoveAtRef.current < APP_MOVE_WINDOW_MS });
    map.on(APP_MOVE_EVENT, onAppMove);
    map.on("moveend", onMoveEnd);
    return () => {
      map.off(APP_MOVE_EVENT, onAppMove);
      map.off("moveend", onMoveEnd);
    };
  }, [map]);
  return state;
}
