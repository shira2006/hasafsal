import { describe, expect, it } from "vitest";
import { distanceMeters, formatDistance } from "./geo";

describe("distanceMeters", () => {
  it("is zero for the same point", () => {
    expect(distanceMeters([32.0853, 34.7818], [32.0853, 34.7818])).toBe(0);
  });

  it("measures about 111 km per degree of latitude", () => {
    expect(distanceMeters([32, 34], [33, 34])).toBeGreaterThan(110_000);
    expect(distanceMeters([32, 34], [33, 34])).toBeLessThan(112_000);
  });

  it("is the same in both directions", () => {
    const a: [number, number] = [32.0853, 34.7818];
    const b: [number, number] = [32.0861, 34.779];
    expect(distanceMeters(a, b)).toBeCloseTo(distanceMeters(b, a), 6);
  });
});

describe("formatDistance", () => {
  it("shows meters under a kilometer, rounded", () => {
    expect(formatDistance(349.6)).toBe("350 מ'");
  });

  it("shows kilometers with one decimal from 1000 meters", () => {
    expect(formatDistance(1000)).toBe('1.0 ק"מ');
    expect(formatDistance(1234)).toBe('1.2 ק"מ');
  });
});
