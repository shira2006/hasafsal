import React from "react";
import { createRoot } from "react-dom/client";
import { DirectionProvider, MantineProvider } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";
import "./theme/mantineStyles";
import "@fontsource-variable/heebo/wght.css";
import "./theme/global.css";
import { MODAL_Z_INDEX, cssVariablesResolver, theme } from "./theme/theme";
import { ensureUser } from "./api/auth";
import { router } from "./router";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { queryClient } from "./lib/queryClient";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* Mantine's components learn the text direction from <html dir="rtl"> (index.html): the one place it is set */}
    <DirectionProvider>
      <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} forceColorScheme="light">
        {/* Opens dialogs from anywhere with `modals.open(...)` (see components/dialogs/openShareDialog) */}
        <ModalsProvider modalProps={{ zIndex: MODAL_Z_INDEX }}>
          {/* The cache for server data (benches, addresses): see src/hooks/api */}
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary>
              <Notifications />
              <RouterProvider router={router} />
            </ErrorBoundary>
          </QueryClientProvider>
        </ModalsProvider>
      </MantineProvider>
    </DirectionProvider>
  </React.StrictMode>
);

// Sign in anonymously in the background, so a session is ready by the first time the user writes something.
// (If it fails, every write tries again and shows its own friendly error.)
ensureUser().catch(() => {});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
}
