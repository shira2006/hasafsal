import type { Bounds } from "../types";
import { distanceMeters } from "../lib/geo";

/**
 * OpenStreetMap's public Nominatim (free). Usage policy: https://operations.osmfoundation.org/policies/nominatim/
 * One request at a time, only after a user action, no autocomplete while typing. Before a public launch, move to a
 * dedicated provider. Search is limited to Israel for now.
 */
const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
/** Show a house number only if the building found is this close to the point. */
const MAX_HOUSE_NUMBER_DISTANCE_M = 25;

export interface GeocodeResult {
  lat: number;
  lng: number;
  label: string;
}

type NominatimAddress = { road?: string; house_number?: string; city?: string; town?: string; village?: string; suburb?: string };
type NominatimResult = { lat: string; lon: string; name?: string; display_name: string; address?: NominatimAddress };

/**
 * "Street number, city". Without a street: the place name, or the first two parts of the full address.
 * withoutHouseNumber: when the building found is far from the point, its house number could mislead.
 */
function addressLabel(result: NominatimResult, withoutHouseNumber = false): string {
  const address = result.address ?? {};
  // Numeric road names (like "1279") mean nothing to users
  const road = address.road && /^\d+$/.test(address.road) ? undefined : address.road;
  const street = [road, withoutHouseNumber ? undefined : address.house_number].filter(Boolean).join(" ");
  // Shorter, and how people actually say it
  const city = (address.city ?? address.town ?? address.village ?? address.suburb)?.replace("תל־אביב–יפו", "תל אביב");
  return (
    [street, city].filter(Boolean).join(", ") ||
    result.name ||
    result.display_name.split(",").slice(0, 2).join(",").trim()
  );
}

/** Address text -> point on the map (prefers results near the visible area). */
export async function geocode(query: string, near: Bounds | null): Promise<GeocodeResult | null> {
  const params = new URLSearchParams({
    format: "jsonv2",
    q: query,
    limit: "1",
    addressdetails: "1",
    "accept-language": "he",
    countrycodes: "il",
  });
  if (near) params.set("viewbox", `${near.west},${near.north},${near.east},${near.south}`);

  const response = await fetch(`${NOMINATIM_URL}/search?${params}`);
  if (!response.ok) throw new Error(`חיפוש כתובת נכשל (${response.status})`);
  const firstResult = ((await response.json()) as NominatimResult[])[0];
  return firstResult ? { lat: Number(firstResult.lat), lng: Number(firstResult.lon), label: addressLabel(firstResult) } : null;
}

/**
 * Point on the map -> real address (for example "דיזנגוף 50, תל אביב"). null if no address was found.
 * `approximate`: the point comes from a rough GPS fix, so leave out the house number.
 */
export async function reverseGeocode(
  lat: number,
  lng: number,
  signal?: AbortSignal,
  options: { approximate?: boolean } = {}
): Promise<string | null> {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat: String(lat),
    lon: String(lng),
    zoom: "18",
    addressdetails: "1",
    "accept-language": "he",
  });
  const response = await fetch(`${NOMINATIM_URL}/reverse?${params}`, { signal });
  if (!response.ok) throw new Error(`זיהוי כתובת נכשל (${response.status})`);
  const result = (await response.json()) as NominatimResult & { error?: string };
  if (result.error) return null;

  // GPS is not precise enough to know which building you stand next to:
  // show a house number only if the building found is very close to the point
  const isFar = distanceMeters([lat, lng], [Number(result.lat), Number(result.lon)]) > MAX_HOUSE_NUMBER_DISTANCE_M;
  return addressLabel(result, isFar || !!options.approximate);
}
