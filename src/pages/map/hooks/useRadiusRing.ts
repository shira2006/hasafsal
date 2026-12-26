import type { GeoJSONSource } from "maplibre-gl";
import { useEffect } from "react";
import { circleAround } from "../../../lib/geo";
import { useBoardFilter } from "../../../stores/boardFilterStore";
import { useMap } from "../../../stores/mapStore";
import { useOrigin } from "../../../stores/userLocationStore";
import { palette } from "../../../theme/theme";

const ID = "radius";
/** Zoomed far out the circle is a speck, so it fades away: from invisible at the first zoom to full at the second. */
const FADE_ZOOMS = [10, 11.5] as const;
const fade = (full: number) => ["interpolate", ["linear"], ["zoom"], FADE_ZOOMS[0], 0, FADE_ZOOMS[1], full] as unknown as number;

/** Draws how far "near me" reaches: a circle around the user with the distance chosen in the filter. */
export function useRadiusRing() {
  const map = useMap();
  const origin = useOrigin();
  const maxMeters = useBoardFilter((filter) => filter.maxMeters);

  useEffect(() => {
    if (!origin || !map.getStyle()) return; // no style = this map was just removed
    const data = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [circleAround(origin, maxMeters)] } } as const;
    const source = map.getSource<GeoJSONSource>(ID);
    if (source) {
      source.setData(data as unknown as GeoJSON.Feature);
      return;
    }
    map.addSource(ID, { type: "geojson", data: data as unknown as GeoJSON.Feature });
    map.addLayer({ id: `${ID}-fill`, type: "fill", source: ID, paint: { "fill-color": palette.leaf, "fill-opacity": fade(0.06) } }, "buildings");
    map.addLayer({
      id: `${ID}-line`,
      type: "line",
      source: ID,
      paint: { "line-color": palette.leaf, "line-width": 2, "line-dasharray": [2, 2], "line-opacity": fade(0.75) },
    });
  }, [map, origin, maxMeters]);
}
