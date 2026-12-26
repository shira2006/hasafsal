import type { Bounds, LatLng } from "../types";

const EARTH_RADIUS_M = 6371000;
const DEGREES_TO_RADIANS = Math.PI / 180;

/** Approximate distance between two points in meters (Haversine formula). */
export function distanceMeters(from: LatLng, to: LatLng): number {
  const deltaLat = (to[0] - from[0]) * DEGREES_TO_RADIANS;
  const deltaLng = (to[1] - from[1]) * DEGREES_TO_RADIANS;
  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(from[0] * DEGREES_TO_RADIANS) * Math.cos(to[0] * DEGREES_TO_RADIANS) * Math.sin(deltaLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(haversine));
}

/** "350 מ'" under a kilometer, otherwise "1.2 ק"מ" (and "2 ק"מ", not "2.0"). */
export function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)} מ'` : `${Number((meters / 1000).toFixed(1))} ק"מ`;
}

/** Is the point inside the rectangle? */
export function isInsideBounds(bounds: Bounds, lat: number, lng: number): boolean {
  return lat >= bounds.south && lat <= bounds.north && lng >= bounds.west && lng <= bounds.east;
}

/** Rounds a rectangle to about 10 meters, so tiny differences between two map moves count as the same area. */
export function roundBounds(bounds: Bounds, decimals = 4): Bounds {
  const round = (value: number) => Number(value.toFixed(decimals));
  return { south: round(bounds.south), west: round(bounds.west), north: round(bounds.north), east: round(bounds.east) };
}

/** A square around a point, `degrees` to each side (0.01 degree is about 1 km). */
export function boundsAround(center: LatLng, degrees: number): Bounds {
  return { south: center[0] - degrees, north: center[0] + degrees, west: center[1] - degrees, east: center[1] + degrees };
}

/** Tel Aviv: where the map starts until we know where the user is. */
export const DEFAULT_MAP_CENTER: LatLng = [32.0853, 34.7818];

/** A circle on the ground as a closed ring of [longitude, latitude] points (the order map data uses). */
export function circleAround([lat, lng]: LatLng, radiusMeters: number, steps = 72): [number, number][] {
  const latRadius = radiusMeters / EARTH_RADIUS_M / DEGREES_TO_RADIANS;
  const lngRadius = latRadius / Math.cos(lat * DEGREES_TO_RADIANS);
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = ((step % steps) / steps) * 2 * Math.PI;
    return [lng + Math.cos(angle) * lngRadius, lat + Math.sin(angle) * latRadius];
  });
}
