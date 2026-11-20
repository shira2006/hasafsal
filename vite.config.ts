import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// The site is served from the root of the domain (www.hasafsal.net), so base is "/"
export default defineConfig({
  plugins: [react()],
  base: "/",
  test: {
    // Hooks and components need a browser-like environment
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
