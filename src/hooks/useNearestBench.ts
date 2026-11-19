import { useEffect, useRef } from "react";
import { fetchNearestItem } from "../lib/items";
import { formatDistance } from "../lib/geo";
import { friendlyError } from "../lib/errors";
import { useToasts } from "../components/common/Toasts";
import type { Item, LatLng } from "../types";
import { useLatestRef } from "./useLatestRef";
import { NO_LOCATION_MESSAGE } from "./useGeolocation";

/** On startup, if the nearest bench is farther than this, zoom out to show both me and it. */
const FAR_BENCH_METERS = 250;

interface Options {
  userPosition: LatLng | null;
  /** Skip the startup zoom (the app was opened from a shared bench link). */
  skipStartupFit: boolean;
  /** Open this bench and move the map to it. */
  onShowBench: (bench: Item) => void;
  /** Make the bench known to the map without opening it. */
  onRememberBench: (bench: Item) => void;
  fitToPoints: (points: LatLng[]) => void;
}

/**
 * The nearest bench to the user:
 * - `goToNearestBench()` (heart button) opens it.
 * - On startup, if it is far from what the map shows, zooms out so both the user and it are visible.
 */
export function useNearestBench({ userPosition, skipStartupFit, onShowBench, onRememberBench, fitToPoints }: Options) {
  const toast = useToasts();
  const onRememberBenchRef = useLatestRef(onRememberBench);
  const fitToPointsRef = useLatestRef(fitToPoints);

  async function goToNearestBench() {
    if (!userPosition) {
      toast.info(NO_LOCATION_MESSAGE);
      return;
    }
    try {
      const nearest = await fetchNearestItem(userPosition[0], userPosition[1]);
      if (!nearest) {
        toast.info("עוד לא פורסמו ספסלים באזור. אפשר להיות הראשונים!");
        return;
      }
      onShowBench(nearest.item);
    } catch (error) {
      toast.error(friendlyError(error, "לא הצלחנו למצוא את הספסל הקרוב"));
    }
  }

  // Once, on the first GPS fix
  const didStartupCheckRef = useRef(false);
  useEffect(() => {
    if (!userPosition || skipStartupFit || didStartupCheckRef.current) return;
    didStartupCheckRef.current = true;
    fetchNearestItem(userPosition[0], userPosition[1])
      .then((nearest) => {
        if (!nearest || nearest.meters <= FAR_BENCH_METERS) return;
        onRememberBenchRef.current(nearest.item);
        fitToPointsRef.current([userPosition, [nearest.item.lat, nearest.item.lng]]);
        toast.info(`הספסל הקרוב ביותר נמצא במרחק ${formatDistance(nearest.meters)}`);
      })
      .catch(() => {
        /* background check: if it fails, just stay on the user's position */
      });
  }, [userPosition, skipStartupFit, toast, onRememberBenchRef, fitToPointsRef]);

  return { goToNearestBench };
}
