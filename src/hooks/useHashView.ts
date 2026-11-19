import { useHash } from "@mantine/hooks";

export type AppView = "map" | "about";

/**
 * Simple hash routing (#/about), so the browser Back button works without any server config.
 * Every other hash, including a shared bench link (#/b/<id>), shows the map.
 */
export function useHashView(): AppView {
  // Read the hash on the first render, so opening #/about never flashes the map first
  const [hash] = useHash({ getInitialValueInEffect: false });
  return hash === "#/about" ? "about" : "map";
}
