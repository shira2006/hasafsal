import React from "react";
import { createRoot } from "react-dom/client";
import { DirectionProvider, MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { HashRouter } from "react-router";
import "./theme/mantineStyles";
import "leaflet/dist/leaflet.css";
import "./theme/global.css";
import { cssVariablesResolver, theme } from "./theme/theme";
import App from "./App";
import ErrorBoundary from "./components/common/ErrorBoundary";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* Mantine's components learn the text direction from <html dir="rtl"> (index.html): the one place it is set */}
    <DirectionProvider>
      <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} forceColorScheme="light">
        <ErrorBoundary>
          <Notifications />
          {/* Hash routing (#/about): the site is on GitHub Pages, which only serves files. See lib/routes.ts */}
          <HashRouter>
            <App />
          </HashRouter>
        </ErrorBoundary>
      </MantineProvider>
    </DirectionProvider>
  </React.StrictMode>
);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
}
