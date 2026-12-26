import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import manifestJson from "../../public/manifest.webmanifest?raw";
import palette from "./palette.json";

/**
 * A few places cannot read the palette (plain HTML and the PWA manifest are not processed by our build),
 * so they repeat the "cream" color. This test fails if one of them drifts from palette.json.
 */
describe("palette copies outside the theme", () => {
  it("index.html theme-color is the cream color", () => {
    const themeColor = /<meta name="theme-color" content="([^"]+)"/.exec(indexHtml)?.[1];
    expect(themeColor).toBe(palette.cream);
  });

  it("the web app manifest uses the cream color for the theme and the splash background", () => {
    const manifest = JSON.parse(manifestJson) as { theme_color: string; background_color: string };
    expect(manifest.theme_color).toBe(palette.cream);
    expect(manifest.background_color).toBe(palette.cream);
  });
});
