import { type RouteObject, createHashRouter, redirect, useRouteError } from "react-router";
import App from "./App";
import BenchLoader from "./components/common/BenchLoader";
import { CrashScreen } from "./components/common/ErrorBoundary";
import { ROUTES, ROUTE_PATTERNS } from "./lib/routes";
import AboutPage from "./pages/about/AboutPage";
import AddPage from "./pages/map/add/AddPage";
import BenchPage from "./pages/map/bench/BenchPage";
import { benchLoader, benchShouldRevalidate } from "./pages/map/bench/benchLoader";
import { BENCH_ROUTE_ID } from "./pages/map/bench/hooks/useRouteBench";
import UpdatePage from "./pages/map/bench/update/UpdatePage";
import MapPage from "./pages/map/MapPage";

/** A route crashed while drawing: the same crash screen as everywhere else. */
function RouteCrash() {
  console.error(useRouteError());
  return <CrashScreen />;
}

/**
 * The route table: which URL shows which screen (see lib/routes.ts for the URLs).
 *
 * Two pages: the map (MapPage, with its panels: a bench, the update sheet, the add sheet) and About. The panels are
 * child routes of MapPage, so the map stays mounted while they open and close; at "/" no panel is open. The bench
 * route (`b/:benchId`) has a loader that loads the bench once for its two children: the bench panel and the update sheet.
 * About is a page of its own. Adding a screen means adding one entry here. (Leaving the map for About removes it; it
 * remembers where it was looking: the view travels in the URL, see lib/mapUrl.ts.)
 */
export const routes: RouteObject[] = [
  {
    element: <App />,
    errorElement: <RouteCrash />,
    HydrateFallback: () => <BenchLoader size={64} />,
    children: [
      {
        path: ROUTES.map,
        element: <MapPage />,
        children: [
          {
            // No element: a route without one just draws its child. It exists to load the bench ONCE for both children.
            path: ROUTE_PATTERNS.bench,
            id: BENCH_ROUTE_ID,
            loader: benchLoader,
            shouldRevalidate: benchShouldRevalidate,
            children: [
              { index: true, element: <BenchPage /> },
              { path: ROUTE_PATTERNS.update, element: <UpdatePage /> },
            ],
          },
          { path: ROUTE_PATTERNS.add, element: <AddPage /> },
        ],
      },
      { path: ROUTE_PATTERNS.about, element: <AboutPage /> },
      // Any other URL: back to the map
      { path: "*", loader: () => redirect(ROUTES.map) },
    ],
  },
];

/** Hash routing (#/about): the site is on GitHub Pages, which only serves files. See lib/routes.ts */
export const router = createHashRouter(routes);
