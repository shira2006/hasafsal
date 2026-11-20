import type { MapLook } from "../types";

/**
 * Where the map was looking the last time it was on screen.
 * The map lives on its own page: opening another page (About) removes it, and coming back builds a new one.
 * Remembering the view lets the new map start exactly where the old one was.
 * A plain module-level value: it is about this browser session, not about any one screen.
 * (A full page reload starts fresh.)
 */
let lastView: MapLook | null = null;

export const rememberMapView = (look: MapLook) => {
  lastView = look;
};

/** The remembered view, or null if the map was never shown in this session. */
export const recallMapView = (): MapLook | null => lastView;

/** For tests. */
export const forgetMapView = () => {
  lastView = null;
};
