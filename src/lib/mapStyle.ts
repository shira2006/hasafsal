import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

/**
 * How the map looks. The data and the base style come from OpenFreeMap (OpenStreetMap data, free, no key); here it is
 * recolored to go with the board, names are Hebrew, clutter is removed and buildings get a little height.
 */

const HIDDEN_LAYERS = /shield|railway_.*dash|label_country|label_state|^building$/;

const CITY_NAMES = /^label_(city|town)/;
const CITY_NAMES_UNTIL_ZOOM = 13.5;

const PAINT: Record<string, Record<string, unknown>> = {
  background: { "background-color": "#f3efe4" },
  park: { "fill-color": "#c5dbae", "fill-opacity": 1 },
  landcover_wood: { "fill-color": "#bcd5a5", "fill-opacity": 0.8 },
  landuse_residential: { "fill-color": "#f0ebdf", "fill-opacity": 1 },
  water: { "fill-color": "#a5d0d8" },
  waterway: { "line-color": "#a5d0d8" },
  highway_path: { "line-color": "#d9d1bd" },
  highway_minor: { "line-color": "#ffffff", "line-opacity": 1 },
  highway_major_casing: { "line-color": "#dcc9a0" },
  highway_major_inner: { "line-color": "#fdeec8" },
  highway_major_subtle: { "line-color": "#f3e3bd" },
  highway_motorway_casing: { "line-color": "#cfae74" },
  highway_motorway_inner: { "line-color": "#f8d99c" },
};

const BUILDING_HEIGHT = ["coalesce", ["get", "render_height"], 8];

const buildings = {
  id: "buildings",
  type: "fill-extrusion",
  source: "openmaptiles",
  "source-layer": "building",
  minzoom: 14,
  paint: {
    "fill-extrusion-color": ["interpolate", ["linear"], BUILDING_HEIGHT, 0, "#e9e2d2", 40, "#dcd3bf", 120, "#cbbfa6"],
    "fill-extrusion-height": ["*", BUILDING_HEIGHT, 0.7],
    "fill-extrusion-opacity": 0.8,
  },
} as unknown as LayerSpecification;

function restyle(layer: LayerSpecification): LayerSpecification {
  const next = { ...layer, paint: { ...layer.paint, ...PAINT[layer.id] } } as LayerSpecification;
  // Close up, the name of the city only covers the streets
  if (CITY_NAMES.test(next.id)) next.maxzoom = CITY_NAMES_UNTIL_ZOOM;
  if (next.type !== "symbol" || !next.layout?.["text-field"]) return next;
  next.layout = { ...next.layout, "text-field": ["coalesce", ["get", "name:he"], ["get", "name"]] };
  next.paint = {
    ...next.paint,
    "text-color": layer.id.includes("water") ? "#3b7480" : "#5a5c52",
    "text-halo-color": "#fbf8f0",
    "text-halo-width": 1.6,
  };
  return next;
}

/** The base style with our look. */
export function boardMapStyle(base: StyleSpecification): StyleSpecification {
  const layers = base.layers.filter((layer) => !HIDDEN_LAYERS.test(layer.id) && !("source" in layer && layer.source === "ne2_shaded")).map(restyle);
  // Buildings go under the first label, so they never cover a street name
  const firstLabel = layers.findIndex((layer) => layer.type === "symbol");
  layers.splice(firstLabel < 0 ? layers.length : firstLabel, 0, buildings);
  const { ne2_shaded: _unused, ...sources } = base.sources;
  return { ...base, sources, layers };
}
