import { useMatch } from "react-router";
import { PANEL_PATTERNS, isBenchId } from "../../lib/routes";

export type PanelKind = "none" | "bench" | "update" | "add";

export interface Panel {
  /** Which panel the URL asks for next to the map ("none" = the plain map) */
  kind: PanelKind;
  /** The bench the panel is about (bench and update), or null. Only ever a well-formed id. */
  benchId: string | null;
}

/**
 * Which panel is open, read from the URL. THE one place that knows how to answer "what is open?": everything that
 * used to ask `useMatch(...)` for itself (the map's pins and buttons, navigation) reads this instead.
 */
export function usePanel(): Panel {
  const update = useMatch(PANEL_PATTERNS.update);
  const bench = useMatch(PANEL_PATTERNS.bench);
  const add = useMatch(PANEL_PATTERNS.add);

  const match = update ?? bench;
  if (match) {
    const id = match.params.benchId;
    return { kind: update ? "update" : "bench", benchId: isBenchId(id) ? id : null };
  }
  return { kind: add ? "add" : "none", benchId: null };
}
