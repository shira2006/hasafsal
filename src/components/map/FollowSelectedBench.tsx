import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { useActiveRoute } from "../../hooks/routing/useActiveRoute";
import { focusOnPoint } from "../../lib/mapCommands";
import { selectedBenchIdOf } from "../../lib/routes";
import { useBenchQuery } from "../../queries/benchQueries";

/**
 * Brings the bench of the open panel into view (tap a heart, open a shared link, nearest bench).
 * The panel is chosen by the URL, so the map follows the URL: no one has to send it a command.
 */
export default function FollowSelectedBench() {
  const map = useMap();
  const { data: bench } = useBenchQuery(selectedBenchIdOf(useActiveRoute()) ?? undefined);
  const benchId = bench?.id;
  const lat = bench?.lat;
  const lng = bench?.lng;

  useEffect(() => {
    if (benchId !== undefined && lat !== undefined && lng !== undefined) focusOnPoint(map, [lat, lng]);
  }, [map, benchId, lat, lng]);
  return null;
}
