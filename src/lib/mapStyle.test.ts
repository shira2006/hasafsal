import type { StyleSpecification } from "maplibre-gl";
import { describe, expect, it } from "vitest";
import { boardMapStyle } from "./mapStyle";

const base = {
  version: 8,
  sources: { openmaptiles: { type: "vector" }, ne2_shaded: { type: "raster" } },
  layers: [
    { id: "background", type: "background", paint: { "background-color": "red" } },
    { id: "shade", type: "raster", source: "ne2_shaded" },
    { id: "building", type: "fill", source: "openmaptiles" },
    { id: "road_shield", type: "symbol", source: "openmaptiles" },
    { id: "street", type: "symbol", source: "openmaptiles", layout: { "text-field": ["get", "name"] } },
  ],
} as unknown as StyleSpecification;

describe("boardMapStyle", () => {
  it("recolors, removes clutter, and puts the buildings under the labels", () => {
    const style = boardMapStyle(base);
    expect(style.layers.map((layer) => layer.id)).toEqual(["background", "buildings", "street"]);
    expect(Object.keys(style.sources)).toEqual(["openmaptiles"]);
    expect(style.layers[0].paint).not.toEqual(base.layers[0].paint);
  });

  it("prefers Hebrew names", () => {
    expect(JSON.stringify(boardMapStyle(base).layers[2].layout)).toContain("name:he");
  });
});
