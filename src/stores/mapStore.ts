import type { Map as MapLibreMap } from "maplibre-gl";
import { create } from "zustand";

/**
 * The map, once it is ready to use, or null (still loading, or the browser cannot draw it).
 * It is in a store because things OUTSIDE the map need it too: the small map picture on the board, and the notices that
 * fly between the board and their place on the map. Only MapView writes it.
 */
export const useMapStore = create<{ map: MapLibreMap | null; /** It will not come: no network for the style, or no WebGL */ hasFailed: boolean }>(() => ({ map: null, hasFailed: false }));

/** The map, inside components and hooks that are drawn only when it is ready (everything under MapView). */
export const useMap = (): MapLibreMap => useMapStore((state) => state.map) as MapLibreMap;
