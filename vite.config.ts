import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import benchDrawing from "./src/assets/bench-loader-paths.json";

/**
 * Fills the first-paint loader into index.html (the bench drawing shown before the JavaScript loads).
 * The drawing comes from the same JSON file as <BenchLoader>, so the bench is defined only once.
 * Styles: src/theme/boot.css.
 */
function bootLoaderPlugin(): Plugin {
  const { viewBox, strokes, heart } = benchDrawing;
  const strokePaths = strokes.map((d, index) => `<path style="--i:${index}" pathLength="1" d="${d}" />`).join("");
  const markup =
    `<div class="boot" role="status" aria-label="טוענים">` +
    `<svg viewBox="${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}" width="150" height="78" aria-hidden="true">` +
    `${strokePaths}<path class="heart" d="${heart}" />` +
    `</svg></div>`;

  return {
    name: "boot-loader",
    transformIndexHtml: (html) => html.replace("<!-- BOOT_LOADER_PLACEHOLDER -->", markup),
  };
}

// The site is served from the root of the domain (www.hasafsal.net), so base is "/"
export default defineConfig({
  plugins: [react(), bootLoaderPlugin()],
  base: "/",
  test: {
    // Hooks and components need a browser-like environment
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
