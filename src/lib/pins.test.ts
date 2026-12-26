import { describe, expect, it } from "vitest";
import type { Bench } from "../types";
import { buildPinIndex, categoryRing, pinLevel, pinsInView } from "./pins";

const WORLD = { south: 31, west: 34, north: 33, east: 35.5 };
const bench = (id: string, lat: number, lng: number) => ({ id, lat, lng }) as Bench;

describe("pins", () => {
  it("groups close benches when zoomed out, and separates them when zoomed in", () => {
    const index = buildPinIndex([bench("a", 32.08, 34.78), bench("b", 32.081, 34.781), bench("c", 32.8, 35)]);

    const out = pinsInView(index, WORLD, 10);
    expect(out).toHaveLength(2);
    expect(out[0]).toMatchObject({ kind: "group", count: 2 });

    const near = pinsInView(index, WORLD, 17);
    expect(near.map((pin) => pin.kind)).toEqual(["bench", "bench", "bench"]);
  });

  it("benches of the very same spot get their own places, so each can be tapped", () => {
    const index = buildPinIndex([bench("a", 32.08, 34.78), bench("b", 32.08, 34.78)]);
    const [first, second] = pinsInView(index, WORLD, 18);
    expect(first.kind === "bench" && second.kind === "bench" && first.offset.join() !== second.offset.join()).toBe(true);
  });

  it("the ring of a group has a slice for each category, by how many there are", () => {
    expect(categoryRing(["books", "home", "books", "home"])).toBe("conic-gradient(var(--mantine-color-books-6) 0% 50%, var(--mantine-color-home-6) 50% 100%)");
  });

  it("pins say more the closer the map is", () => {
    expect([10, 14, 17].map(pinLevel)).toEqual(["far", "middle", "near"]);
  });
});
