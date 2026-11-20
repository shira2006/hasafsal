import type L from "leaflet";
import { useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import { consumeAppMove } from "../../../lib/mapCommands";
import type { Bounds } from "../../../types";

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
 */
export function useMapBounds(): MapBounds {
  const map = useMap();
  const [state, setState] = useState<MapBounds>(() => ({ bounds: readBounds(map), movedByApp: false }));

  useMapEvents({
    moveend: () => setState({ bounds: readBounds(map), movedByApp: consumeAppMove() }),
  });
  return state;
}
