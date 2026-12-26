import Supercluster from "supercluster";
import type { Bench, Bounds, Category, LatLng } from "../types";
import { categoryColor, mainCategory } from "./categories";

/** How much of a pin is drawn, by how close the map is (see MapMarkers.module.css). */
export type PinLevel = "far" | "middle" | "near";

/** Below: only small dots with an icon. */
const MIDDLE_FROM_ZOOM = 13;
/** From here on there is room for the photo and the name. */
const NEAR_FROM_ZOOM = 16;

export const pinLevel = (zoom: number): PinLevel => (zoom < MIDDLE_FROM_ZOOM ? "far" : zoom < NEAR_FROM_ZOOM ? "middle" : "near");

/** Pins closer than this on the screen become one, with a number. */
const CLUSTER_RADIUS_PX = 52;
/** Closer than this there are no more groups: every bench has its own pin. */
export const LAST_CLUSTER_ZOOM = 15;

export type Pin =
  | { kind: "bench"; bench: Bench; /** Moves pins of the same exact place apart, in pixels */ offset: [number, number] }
  | { kind: "group"; id: number; count: number; /** The main category of each bench in it */ categories: Category[]; point: LatLng; /** The zoom at which it opens */ opensAtZoom: number };

const SPREAD_PX = 34;

/** Benches posted from the very same spot would hide each other: put them around it in a small circle. */
function spreadSameSpot(benches: Bench[]): Pin[] {
  const bySpot = new Map<string, Bench[]>();
  for (const bench of benches) {
    const spot = `${bench.lat.toFixed(4)},${bench.lng.toFixed(4)}`;
    bySpot.set(spot, [...(bySpot.get(spot) ?? []), bench]);
  }
  return [...bySpot.values()].flatMap((group) =>
    group.map((bench, index): Pin => {
      if (group.length === 1) return { kind: "bench", bench, offset: [0, 0] };
      const angle = (index / group.length) * 2 * Math.PI;
      return { kind: "bench", bench, offset: [Math.round(Math.cos(angle) * SPREAD_PX), Math.round(Math.sin(angle) * SPREAD_PX)] };
    })
  );
}

export function buildPinIndex(benches: Bench[]) {
  const index = new Supercluster<{ bench: Bench }>({ radius: CLUSTER_RADIUS_PX, maxZoom: LAST_CLUSTER_ZOOM, extent: 512 });
  index.load(
    benches.map((bench) => ({
      type: "Feature",
      properties: { bench },
      geometry: { type: "Point", coordinates: [bench.lng, bench.lat] },
    }))
  );
  return index;
}

/**
 * The colors of a group as a ring, one slice per category, so also a group says what is in it: a CSS `conic-gradient`.
 */
export function categoryRing(categories: Category[]): string {
  const sorted = [...categories].sort();
  const slices = [...new Set(sorted)].map((category) => {
    const from = (sorted.indexOf(category) / sorted.length) * 100;
    const to = ((sorted.lastIndexOf(category) + 1) / sorted.length) * 100;
    return `${categoryColor(category)} ${from}% ${to}%`;
  });
  return `conic-gradient(${slices.join(", ")})`;
}

/** What to draw in the visible area at this zoom: single benches, and groups with a number. */
export function pinsInView(index: ReturnType<typeof buildPinIndex>, bounds: Bounds, zoom: number): Pin[] {
  const features = index.getClusters([bounds.west, bounds.south, bounds.east, bounds.north], Math.floor(zoom));
  const groups: Pin[] = [];
  const singles: Bench[] = [];
  for (const { properties, geometry } of features) {
    if ("cluster" in properties && properties.cluster) {
      const [lng, lat] = geometry.coordinates;
      const id = properties.cluster_id;
      groups.push({ kind: "group", id, count: properties.point_count, categories: index.getLeaves(id, Number.POSITIVE_INFINITY).map((leaf) => mainCategory(leaf.properties.bench)), point: [lat, lng], opensAtZoom: index.getClusterExpansionZoom(id) });
    } else singles.push((properties as { bench: Bench }).bench);
  }
  return [...groups, ...spreadSameSpot(singles)];
}
