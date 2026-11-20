import { Navigate, Route, Routes } from "react-router";
import { ROUTES, ROUTE_PATTERNS } from "./lib/routes";
import Navbar from "./components/layout/Navbar";
import AboutPage from "./components/about/AboutPage";
import AddPage from "./pages/AddPage";
import BenchPage from "./pages/BenchPage";
import MapPage from "./pages/MapPage";
import UpdatePage from "./pages/UpdatePage";
import classes from "./App.module.css";

/**
 * The app shell: the navbar, and the screen the URL asks for (see lib/routes.ts for the URLs).
 *
 * Every screen lives INSIDE MapPage, which stays mounted while the URL changes. That keeps the map's position and zoom
 * when you open About and come back, and it makes panels (a bench, the update sheet, the add sheet) simple routes:
 * adding a screen means adding one <Route> line here.
 */
export default function App() {
  return (
    <div className={classes.app}>
      <Navbar />
      <Routes>
        <Route element={<MapPage />}>
          <Route index element={null} />
          <Route path={ROUTE_PATTERNS.bench} element={<BenchPage />} />
          <Route path={ROUTE_PATTERNS.update} element={<UpdatePage />} />
          <Route path={ROUTE_PATTERNS.add} element={<AddPage />} />
          <Route path={ROUTE_PATTERNS.about} element={<AboutPage />} />
          {/* Any other URL: back to the map */}
          <Route path="*" element={<Navigate to={ROUTES.map} replace />} />
        </Route>
      </Routes>
    </div>
  );
}
