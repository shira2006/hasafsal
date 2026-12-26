import type { Bench, Category, LatLng } from "../types";
import { distanceMeters } from "./geo";

export type BoardSort = "near" | "new";

export interface BoardFilter {
  /** Show only these (empty = everything) */
  categories: Category[];
  /** Only this close to the user */
  maxMeters: number;
  sort: BoardSort;
}

/** The distances to choose from. The widest one is also the area the board loads. */
export const DISTANCES_M = [500, 1000, 2000] as const;
export const BOARD_RADIUS_M = 2000;

export interface NearbyBench {
  bench: Bench;
  meters: number;
}

const categoriesOf = (bench: Bench): Category[] => (bench.categories?.length ? bench.categories : ["other"]);

export const matchesCategories = (bench: Bench, categories: Category[]): boolean =>
  categories.length === 0 || categoriesOf(bench).some((category) => categories.includes(category));

/** The benches close enough to `origin`, each with its distance. */
export function benchesWithin(benches: Bench[], origin: LatLng, maxMeters: number): NearbyBench[] {
  return benches
    .map((bench) => ({ bench, meters: distanceMeters(origin, [bench.lat, bench.lng]) }))
    .filter(({ meters }) => meters <= maxMeters);
}

/** What the board shows, in order. */
export function filterAndSort(nearby: NearbyBench[], { categories, sort }: Pick<BoardFilter, "categories" | "sort">): NearbyBench[] {
  return nearby
    .filter(({ bench }) => matchesCategories(bench, categories))
    .sort((a, b) => (sort === "near" ? a.meters - b.meters : Date.parse(b.bench.created_at) - Date.parse(a.bench.created_at)));
}

/** How many there are of each category (a bench with two categories counts in both). */
export function countByCategory(nearby: NearbyBench[]): Partial<Record<Category, number>> {
  const counts: Partial<Record<Category, number>> = {};
  for (const { bench } of nearby) for (const category of categoriesOf(bench)) counts[category] = (counts[category] ?? 0) + 1;
  return counts;
}
