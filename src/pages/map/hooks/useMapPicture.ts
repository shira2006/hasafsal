import { useEffect, useState } from "react";
import { categoryInfo, mainCategory } from "../../../lib/categories";
import type { NearbyBench } from "../../../lib/boardList";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { toLngLat } from "../../../lib/mapCommands";
import { useMapStore } from "../../../stores/mapStore";
import { palette } from "../../../theme/theme";

/** The part of the map in the picture, and the size of the picture, in pixels */
const AREA_PX = 300;
const PICTURE_PX = 176;

/**
 * A small picture of the real map behind the board, with the notices as dots: the button that opens the map shows what
 * is there. Taken when the map has finished drawing, and again when the notices change. null until there is one.
 */
export function useMapPicture(shown: NearbyBench[], isActive: boolean): string | null {
  const map = useMapStore((state) => state.map);
  const [picture, setPicture] = useState<string | null>(null);
  const shownRef = useLatestRef(shown);
  const key = shown.map(({ bench }) => bench.id).join();

  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` says when the notices in shownRef changed
  useEffect(() => {
    if (!map || !isActive) return;

    function draw() {
      if (!map) return;
      const source = map.getCanvas();
      const { clientWidth, clientHeight } = map.getContainer();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PICTURE_PX;
      const context = canvas.getContext("2d");
      if (!context || clientWidth === 0) return;
      const ratio = source.width / clientWidth;
      const left = (clientWidth - AREA_PX) / 2;
      const top = (clientHeight - AREA_PX) / 2;
      context.drawImage(source, left * ratio, top * ratio, AREA_PX * ratio, AREA_PX * ratio, 0, 0, PICTURE_PX, PICTURE_PX);
      for (const { bench } of shownRef.current) {
        const { x, y } = map.project(toLngLat([bench.lat, bench.lng]));
        context.beginPath();
        context.arc(((x - left) / AREA_PX) * PICTURE_PX, ((y - top) / AREA_PX) * PICTURE_PX, 9, 0, 2 * Math.PI);
        context.fillStyle = palette[categoryInfo(mainCategory(bench)).id];
        context.fill();
        context.lineWidth = 3;
        context.strokeStyle = "white";
        context.stroke();
      }
      setPicture(canvas.toDataURL("image/jpeg", 0.8));
    }

    // The drawing can only be read in the moment it is drawn: wait until everything is loaded, then draw once more
    const onIdle = () => {
      map.once("render", draw);
      map.triggerRepaint();
    };
    map.once("idle", onIdle);
    map.triggerRepaint();
    return () => {
      map.off("idle", onIdle);
      map.off("render", draw);
    };
  }, [map, isActive, key, shownRef]);

  return picture;
}
