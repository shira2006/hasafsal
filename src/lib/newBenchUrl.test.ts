import { describe, expect, it } from "vitest";
import { formatPoint, parsePick, pickChanges } from "./newBenchUrl";

describe("newBenchUrl", () => {
  it("reads a pin picked on the map, and one found by an address", () => {
    expect(parsePick("32.08530,34.78180", null)).toEqual({ kind: "map", point: [32.0853, 34.7818] });
    expect(parsePick("32.08530,34.78180", "ארלוזורוב 5")).toEqual({ kind: "search", point: [32.0853, 34.7818], address: "ארלוזורוב 5" });
  });

  it("no pin, or a broken one, means 'current location'", () => {
    expect(parsePick(null, null)).toBeNull();
    expect(parsePick("32", null)).toBeNull();
    expect(parsePick("a,b", null)).toBeNull();
    expect(parsePick("200,34", null)).toBeNull();
    expect(parsePick(null, "an address without a pin")).toBeNull();
  });

  it("writes what it reads", () => {
    const search = pickChanges({ kind: "search", point: [32.0853, 34.7818], address: "ארלוזורוב 5" });
    expect(search).toEqual({ pin: formatPoint([32.0853, 34.7818]), addr: "ארלוזורוב 5" });
    expect(pickChanges({ kind: "map", point: [1, 2] })).toEqual({ pin: "1.00000,2.00000", addr: null });
    expect(pickChanges(null)).toEqual({ pin: null, addr: null });
  });
});
