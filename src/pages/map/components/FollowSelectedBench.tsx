import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { useOpenBenchId } from "../../../hooks/routing/useOpenBenchId";
import { focusOnPoint } from "../../../lib/mapCommands";
import { useBenchQuery } from "../../../hooks/api/benchQueries";

/**
 * Brings the bench of the open panel into view (tap a heart, open a shared link, nearest bench).
 * The panel is chosen by the URL, so the map follows the URL: no one has to send it a command.
 * `urlHasView`: the URL already says where the map looks (a copied address bar), so the first bench is not focused.
 */
export default function FollowSelectedBench({ urlHasView }: { urlHasView: boolean }) {
  const map = useMap();
  const openBenchId = useOpenBenchId();
  const { data: bench } = useBenchQuery(openBenchId ?? undefined);
  const benchId = bench?.id;
  const lat = bench?.lat;
  const lng = bench?.lng;
  // The bench the map already shows (so it is not focused again): none, or the one in a URL that has its own view
  const focusedBenchIdRef = useRef<string | null>(urlHasView ? openBenchId : null);

  useEffect(() => {
    if (benchId === undefined || lat === undefined || lng === undefined) {
      if (openBenchId === null) focusedBenchIdRef.current = null; // closed: opening it again focuses it again
      return;
    }
    if (focusedBenchIdRef.current === benchId) return;
    focusedBenchIdRef.current = benchId;
    focusOnPoint(map, [lat, lng]);
  }, [map, openBenchId, benchId, lat, lng]);
  return null;
}
