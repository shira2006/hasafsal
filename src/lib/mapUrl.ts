import type { MapLook } from "../types";

/**
 * The map's view lives in the URL, like on Zillow or Google Maps, so copying the address bar shares exactly what you see:
 *
 *   #/?at=32.08530,34.78180,17            the map, looking at this point at zoom 17
 *   #/b/<id>?at=32.08530,34.78180,17      the same view with a bench open
 *
 * `at` is "latitude,longitude,zoom". Coordinates have 5 decimals (about a meter), so the URL changes only when the map
 * really moved. The share link of a bench (lib/share.ts) has no `at`: it opens centered on the bench.
 */
export const MAP_VIEW_PARAM = "at";

const MIN_ZOOM = 1;
const MAX_ZOOM = 19;

/** The view as it is written in the URL. Also used to compare two views: equal text = the same place. */
export function formatMapView({ center, zoom }: MapLook): string {
  return `${center[0].toFixed(5)},${center[1].toFixed(5)},${Number(zoom.toFixed(2))}`;
}

/** The view written in a URL, or null if it is missing or not a real place (garbage in the URL is ignored). */
export function parseMapView(value: string | null): MapLook | null {
  if (!value) return null;
  const parts = value.split(",");
  if (parts.length !== 3) return null;
  const [lat, lng, zoom] = parts.map(Number);
  if (![lat, lng, zoom].every(Number.isFinite)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { center: [lat, lng], zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) };
}

/**
 * A search string (like "?mode=took") with the map view set, written with plain commas so the URL stays readable
 * (URLSearchParams would write them as %2C). The view must come from formatMapView or from a URL that has it.
 * The result has no leading "?" (react-router adds it).
 */
export function searchWithMapView(search: string, view: string | null): string {
  const others = new URLSearchParams(search);
  others.delete(MAP_VIEW_PARAM);
  const parts = others.toString() ? [others.toString()] : [];
  if (view) parts.push(`${MAP_VIEW_PARAM}=${view}`);
  return parts.join("&");
}

/** The map view written in a search string, as text, or null if there is none or it is not a real place. */
export function mapViewInSearch(search: string): string | null {
  const value = new URLSearchParams(search).get(MAP_VIEW_PARAM);
  return parseMapView(value) ? value : null;
}
