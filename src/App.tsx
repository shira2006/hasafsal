import { Navigate, Route, Routes } from "react-router";
import { useConnectionStatus } from "./hooks/common/useConnectionStatus";
import { ROUTES, ROUTE_PATTERNS } from "./lib/routes";
import Navbar from "./components/layout/Navbar";
import AboutPage from "./pages/about/AboutPage";
import AddPage from "./pages/map/add/AddPage";
import BenchPage from "./pages/map/bench/BenchPage";
import MapPage from "./pages/map/MapPage";
import UpdatePage from "./pages/map/update/UpdatePage";
import classes from "./App.module.css";

/**
 * The app shell: the navbar, and the screen the URL asks for (see lib/routes.ts for the URLs).
 *
 * Two pages: the map (MapPage, with its panels: a bench, the update sheet, the add sheet) and About. The panels are
 * child routes of MapPage, so the map stays mounted while they open and close; at "/" no panel is open. About is a page of its own. Adding a
 * screen means adding one <Route> line here. (Leaving the map for About removes it; it remembers where it was
 * looking: the view travels in the URL, see lib/mapUrl.ts.)
 */
export default function App() {
  useConnectionStatus();

  return (
    <div className={classes.app}>
      <Navbar />
      <Routes>
        <Route path="/" element={<MapPage />}>
          <Route path={ROUTE_PATTERNS.bench} element={<BenchPage />} />
          <Route path={ROUTE_PATTERNS.update} element={<UpdatePage />} />
          <Route path={ROUTE_PATTERNS.add} element={<AddPage />} />
        </Route>
        <Route path={ROUTE_PATTERNS.about} element={<AboutPage />} />
        {/* Any other URL: back to the map */}
        <Route path="*" element={<Navigate to={ROUTES.map} replace />} />
      </Routes>
    </div>
  );
}
