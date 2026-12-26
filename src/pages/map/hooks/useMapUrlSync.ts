import type L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { useLocation, useNavigate } from "react-router";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { useUrlMapView } from "../../../hooks/routing/useUrlMapView";
import { markAppMove } from "../../../lib/mapCommands";
import { formatMapView, searchWithMapView } from "../../../lib/mapUrl";

const viewOf = (map: L.Map) => formatMapView({ center: [map.getCenter().lat, map.getCenter().lng], zoom: map.getZoom() });

/**
 * Keeps the map and the address bar the same place, both ways (see lib/mapUrl.ts). Use it inside <MapContainer>.
 * - the map moved: write its view into the URL (replacing the history entry, so panning does not fill the history)
 * - the URL changed (a pasted link, Back, Forward): move the map there
 * Both directions compare the text of the view, so one never triggers the other again.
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
    if (view === urlViewRef.current) return;
    const { pathname, search, state } = locationRef.current;
    // replace: panning does not fill the history. The state is kept: it is what the panel remembers ("opened from the map")
    navigate({ pathname, search: searchWithMapView(search, view) }, { replace: true, state });
  }

  // One listener for the life of the map. (react-leaflet's `useMapEvents` removes and re-adds its listeners on every
  // render, and a move made by another hook in that same moment, like opening a panel, would be missed.)
  const writeMapViewRef = useLatestRef(writeMapView);
  useEffect(() => {
    // Written a moment later, not inside the event: a move can end in the middle of React's own update (a panel opens
    // and moves the map), when the location we read is still the old one and we would write it back
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onMoveEnd = () => {
      clearTimeout(timer);
      timer = setTimeout(() => writeMapViewRef.current(), 0);
    };
    map.on("moveend", onMoveEnd);
    writeMapViewRef.current(); // a map that was just built shows its place in the URL right away
    return () => {
      clearTimeout(timer);
      map.off("moveend", onMoveEnd);
    };
  }, [map, writeMapViewRef]);

  useEffect(() => {
    if (!urlLook || formatMapView(urlLook) === viewOf(map)) return;
    markAppMove(map);
    map.setView(urlLook.center, urlLook.zoom);
  }, [map, urlLook]);
}
