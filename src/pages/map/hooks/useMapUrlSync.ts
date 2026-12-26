import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { useUrlMapView } from "../../../hooks/routing/useUrlMapView";
import { markAppMove, toLngLat } from "../../../lib/mapCommands";
import { formatMapView, searchWithMapView } from "../../../lib/mapUrl";
import { useMap } from "../../../stores/mapStore";

export const viewOf = (map: MapLibreMap) => formatMapView({ center: [map.getCenter().lat, map.getCenter().lng], zoom: map.getZoom() });

/**
 * Keeps the map and the address bar the same place, both ways (see lib/mapUrl.ts). Use it under MapView.
 * - the map moved: write its view into the URL (replacing the history entry, so panning does not fill the history)
 * - the URL changed (a pasted link, Back, Forward): move the map there
 * Both directions compare the text of the view, so one never triggers the other again.
 * While the board is open the URL has no view and the map, waiting behind it, writes nothing.
 */
export function useMapUrlSync() {
  const map = useMap();
  const location = useLocation();
  const navigate = useNavigate();
  const { text: urlView, look: urlLook } = useUrlMapView();
  const urlViewRef = useLatestRef(urlView);
  const locationRef = useLatestRef(location);

  function writeMapView() {
    const view = viewOf(map);
    if (!urlViewRef.current || view === urlViewRef.current) return;
    const { pathname, search, state } = locationRef.current;
    // The state is kept: it is what the panel remembers ("opened from inside the app"). Only a guessed view (see
    // useSwitchView) is not a guess any more once the map has moved
    navigate({ pathname, search: searchWithMapView(search, view) }, { replace: true, state: state?.isGuess ? { ...state, isGuess: false } : state });
  }

  const writeMapViewRef = useLatestRef(writeMapView);
  useEffect(() => {
    // Written a moment later, not inside the event: a move can end in the middle of React's own update, when the
    // location we read is still the old one and we would write it back
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onMoveEnd = () => {
      clearTimeout(timer);
      timer = setTimeout(() => writeMapViewRef.current(), 0);
    };
    map.on("moveend", onMoveEnd);
    return () => {
      clearTimeout(timer);
      map.off("moveend", onMoveEnd);
    };
  }, [map, writeMapViewRef]);

  useEffect(() => {
    if (!urlLook || formatMapView(urlLook) === viewOf(map)) return;
    markAppMove(map);
    map.jumpTo({ center: toLngLat(urlLook.center), zoom: urlLook.zoom });
  }, [map, urlLook]);
}
