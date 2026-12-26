import rtlTextPluginUrl from "@mapbox/mapbox-gl-rtl-text/mapbox-gl-rtl-text.min.js?url";
import { AttributionControl, Map as MapLibreMap, getRTLTextPluginStatus, setRTLTextPlugin } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { fetchMapStyle } from "../../../api/mapStyle";
import { usePanel } from "../../../hooks/routing/usePanel";
import { useUrlMapView } from "../../../hooks/routing/useUrlMapView";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { CENTER_ZOOM, markAppMove, toLngLat } from "../../../lib/mapCommands";
import { useMapStore } from "../../../stores/mapStore";
import { useUserLocationStore } from "../../../stores/userLocationStore";
import { useFocusPanel } from "../hooks/useFocusPanel";
import { useMapPins } from "../hooks/useMapPins";
import { useMapUrlSync } from "../hooks/useMapUrlSync";
import { usePinLevel } from "../hooks/usePinLevel";
import { useRadiusRing } from "../hooks/useRadiusRing";
import type { MapState } from "../hooks/useSwitchView";
import { useStartAtUser } from "../hooks/useStartAtUser";
import MapMarkers from "./MapMarkers";
import MapOverlays from "./MapOverlays";
import classes from "./MapView.module.css";

/** A slight tilt, so the streets have depth */
const PITCH = 38;

// Hebrew street names need this small add-on to be written right to left (loaded only when a label needs it)
if (getRTLTextPluginStatus() === "unavailable") setRTLTextPlugin(rtlTextPluginUrl, true);

/**
 * The map (MapLibre, vector tiles). Loaded as its own chunk, after the board: see MapPage. It stays behind the board
 * while the board is open, so switching is immediate and the notices can fly to their places.
 * Where it starts comes from the URL (`?at=`, see lib/mapUrl.ts), otherwise from where the user is.
 */
export default function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { look } = useUrlMapView();
  const { benchId } = usePanel();
  const isGuess = (useLocation().state as MapState | null)?.isGuess === true;
  // Read once: after that the map is the one that moves, and useMapUrlSync keeps the URL in step with it
  const [start] = useState(() => ({ look, hasPlace: (look !== null && !isGuess) || benchId !== null }));
  const isReady = useMapStore((state) => state.map !== null);
  const hasFailed = useMapStore((state) => state.hasFailed);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const abort = new AbortController();
    let map: MapLibreMap | null = null;

    fetchMapStyle(abort.signal)
      .then((style) => {
        const { anchor, chosenPlace } = useUserLocationStore.getState();
        const created = new MapLibreMap({
          container,
          style,
          center: toLngLat(start.look?.center ?? anchor ?? chosenPlace?.point ?? DEFAULT_MAP_CENTER),
          zoom: start.look?.zoom ?? CENTER_ZOOM,
          minZoom: 7,
          maxZoom: 18.5,
          pitch: PITCH,
          maxPitch: PITCH,
          dragRotate: false,
          pitchWithRotate: false,
          attributionControl: false,
        });
        map = created;
        created.touchZoomRotate.disableRotation();
        created.addControl(new AttributionControl({ compact: false }), "bottom-left");
        created.on("resize", () => markAppMove(created));
        created.on("error", ({ error }) => console.error("map", error));
        created.once("style.load", () => {
          if (!abort.signal.aborted) useMapStore.setState({ map: created });
        });
      })
      .catch((error) => {
        if (abort.signal.aborted) return;
        console.error(error); // no network for the style, or no WebGL in this browser
        useMapStore.setState({ hasFailed: true });
      });

    return () => {
      abort.abort();
      useMapStore.setState({ map: null, hasFailed: false });
      map?.remove();
    };
  }, [start]);

  return (
    <>
      <div ref={containerRef} className={classes.map} />
      {hasFailed && <p className={classes.failed}>המפה לא נטענה. אפשר לרענן, או להמשיך מהלוח.</p>}
      {isReady && <MapContents hasPlace={start.hasPlace} urlHasView={start.look !== null} />}
    </>
  );
}

/** Everything on the ready map. The behaviours are hooks, one job each; what is drawn is two components. */
function MapContents({ hasPlace, urlHasView }: { hasPlace: boolean; urlHasView: boolean }) {
  useMapUrlSync();
  useStartAtUser(hasPlace); // after the URL sync, which would take the map back to the place in the URL
  useFocusPanel(urlHasView);
  usePinLevel();
  useRadiusRing();
  const { pins, isLoadingBenches } = useMapPins();

  return (
    <>
      <MapMarkers pins={pins} />
      <MapOverlays isLoadingBenches={isLoadingBenches} />
    </>
  );
}
