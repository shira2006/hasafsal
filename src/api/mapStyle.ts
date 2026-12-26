import type { StyleSpecification } from "maplibre-gl";
import { boardMapStyle } from "../lib/mapStyle";

const BASE_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/** The map's style (OpenFreeMap: free, no key), in our colors. */
export async function fetchMapStyle(signal: AbortSignal): Promise<StyleSpecification> {
  const response = await fetch(BASE_STYLE_URL, { signal });
  if (!response.ok) throw new Error(`map style (${response.status})`);
  return boardMapStyle((await response.json()) as StyleSpecification);
}
