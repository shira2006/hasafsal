import type { LatLng } from "../types";

/**
 * The state of the add screen that the MAP also needs, kept in the URL (so a refresh or a copied link keeps it, and
 * leaving the screen forgets it with no cleanup code):
 *
 *   #/add?pin=32.08530,34.78180          the spot the user picked on the map
 *   #/add?pin=...&addr=ארלוזורוב 5        ...or found by typing an address (the text is its label)
 *   #/add?placing=1                      the user is placing the pin on the map (drag it, or tap)
 *
 * No `pin` means "current location" (the GPS).
 */
export const PIN_PARAM = "pin";
export const ADDRESS_PARAM = "addr";
export const PLACING_PARAM = "placing";

/** A spot the user picked themselves, instead of the default "current location". */
export type Pick = { kind: "map"; point: LatLng } | { kind: "search"; point: LatLng; address: string };

/** About a meter. Also how the pin is compared: equal text = the same place. */
export const formatPoint = (point: LatLng): string => `${point[0].toFixed(5)},${point[1].toFixed(5)}`;

function parsePoint(value: string | null): LatLng | null {
  const parts = value?.split(",");
  if (parts?.length !== 2) return null;
  const [lat, lng] = parts.map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

/** The pick written in the URL, or null (garbage in the URL is ignored). */
export function parsePick(pin: string | null, address: string | null): Pick | null {
  const point = parsePoint(pin);
  if (!point) return null;
  return address ? { kind: "search", point, address } : { kind: "map", point };
}

/** The URL parameters that say this pick (null = back to the current location), for `mergeSearch`. */
export function pickChanges(pick: Pick | null): Record<string, string | null> {
  return {
    [PIN_PARAM]: pick ? formatPoint(pick.point) : null,
    [ADDRESS_PARAM]: pick?.kind === "search" ? pick.address : null,
  };
}
