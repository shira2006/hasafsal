import { useCallback, useState } from "react";
import type { ActivePanel, Item, UpdateMode } from "../types";

/**
 * Which panel is open: nothing, a bench, the update sheet or the add sheet.
 * It is ONE state value, so opening one panel closes the previous one automatically.
 */
export function useActivePanel() {
  const [panel, setPanel] = useState<ActivePanel>({ type: "none" });

  const showBench = useCallback((benchId: string) => setPanel({ type: "bench", benchId }), []);
  const startUpdate = useCallback((bench: Item, mode: UpdateMode) => setPanel({ type: "update", bench, mode }), []);
  const startAdd = useCallback(() => setPanel({ type: "add" }), []);
  const closePanel = useCallback(() => setPanel({ type: "none" }), []);

  /** The bench the panel is about: its heart is highlighted on the map. */
  const selectedBenchId = panel.type === "bench" ? panel.benchId : panel.type === "update" ? panel.bench.id : null;

  return { panel, selectedBenchId, showBench, startUpdate, startAdd, closePanel };
}
