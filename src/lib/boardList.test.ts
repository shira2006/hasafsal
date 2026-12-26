import { describe, expect, it } from "vitest";
import type { Bench, LatLng } from "../types";
import { benchesWithin, countByCategory, filterAndSort } from "./boardList";

const ME: LatLng = [32.08, 34.78];
// 0.001 degree of latitude is about 111 meters
const bench = (id: string, north: number, minutesOld: number, categories: Bench["categories"] = []) =>
  ({ id, lat: 32.08 + north / 1000, lng: 34.78, categories, created_at: new Date(1e12 - minutesOld * 60_000).toISOString() }) as Bench;

const near = bench("near", 1, 90, ["books", "home"]);
const middle = bench("middle", 6, 5, ["furniture"]);
const far = bench("far", 30, 1);
const ids = (list: { bench: Bench }[]) => list.map((item) => item.bench.id);

describe("boardList", () => {
  it("keeps only what is close enough, with its distance", () => {
    const list = benchesWithin([far, middle, near], ME, 1000);
    expect(ids(list)).toEqual(["middle", "near"]);
    expect(Math.round(list[1].meters)).toBe(111);
    expect(ids(benchesWithin([far, middle, near], ME, 500))).toEqual(["near"]);
  });

  it("sorts by distance or by time", () => {
    const list = benchesWithin([middle, near], ME, 2000);
    expect(ids(filterAndSort(list, { categories: [], sort: "near" }))).toEqual(["near", "middle"]);
    expect(ids(filterAndSort(list, { categories: [], sort: "new" }))).toEqual(["middle", "near"]);
  });

  it("filters by any of the chosen categories; without categories it is 'other'", () => {
    const list = benchesWithin([near, middle, far], ME, 5000);
    expect(ids(filterAndSort(list, { categories: ["home", "furniture"], sort: "near" }))).toEqual(["near", "middle"]);
    expect(ids(filterAndSort(list, { categories: ["other"], sort: "near" }))).toEqual(["far"]);
    expect(countByCategory(list)).toEqual({ books: 1, home: 1, furniture: 1, other: 1 });
  });
});
