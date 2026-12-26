import { describe, expect, it } from "vitest";
import { formatMapView, mapViewInSearch, parseMapView, searchWithMapView } from "./mapUrl";

describe("mapUrl", () => {
  it("writes the view as lat,lng,zoom (the zoom in the URL is one more than the map library's)", () => {
    expect(formatMapView({ center: [32.0853, 34.7818], zoom: 16 })).toBe("32.08530,34.78180,17");
    expect(formatMapView({ center: [32.0853, 34.7818], zoom: 15.5 })).toBe("32.08530,34.78180,16.5");
  });

  it("reads back what it wrote", () => {
    const view = { center: [32.0853, 34.7818] as [number, number], zoom: 17 };
    expect(parseMapView(formatMapView(view))).toEqual(view);
  });

  it("ignores a missing or broken value", () => {
    expect(parseMapView(null)).toBeNull();
    expect(parseMapView("")).toBeNull();
    expect(parseMapView("32,34")).toBeNull();
    expect(parseMapView("a,b,c")).toBeNull();
    expect(parseMapView("200,34,17")).toBeNull(); // not a latitude
    expect(parseMapView("32,500,17")).toBeNull(); // not a longitude
  });

  it("keeps the zoom within what the map can show", () => {
    expect(parseMapView("32,34,99")?.zoom).toBe(18);
    expect(parseMapView("32,34,-3")?.zoom).toBe(0);
  });
});

describe("searchWithMapView", () => {
  it("adds the view with plain commas", () => {
    expect(searchWithMapView("", "32.08530,34.78180,17")).toBe("at=32.08530,34.78180,17");
  });

  it("keeps the other parameters and replaces an old view", () => {
    expect(searchWithMapView("?x=1&at=1,2,3", "32.08530,34.78180,17")).toBe("x=1&at=32.08530,34.78180,17");
  });

  it("without a view, keeps only the other parameters", () => {
    expect(searchWithMapView("?x=1", null)).toBe("x=1");
    expect(searchWithMapView("?at=1,2,3", null)).toBe("");
  });

  it("reads the view back from a search string", () => {
    expect(mapViewInSearch("?x=1&at=32.08530,34.78180,17")).toBe("32.08530,34.78180,17");
    expect(mapViewInSearch("")).toBeNull();
    expect(mapViewInSearch("?at=junk&x=1")).toBeNull(); // broken: ignored, never copied into other URLs
  });
});
