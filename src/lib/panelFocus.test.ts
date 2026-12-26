import { describe, expect, it } from "vitest";
import { panelFocusKey } from "./panelFocus";

const ID = "123e4567-e89b-12d3-a456-426614174000";
const none = { kind: "none", benchId: null } as const;

describe("panelFocusKey", () => {
  it("does not move the map when no panel is open", () => {
    expect(panelFocusKey(none, null)).toBeNull();
  });

  it("a bench and its update sheet have different keys, so opening the sheet puts the map back on the bench", () => {
    const bench = panelFocusKey({ kind: "bench", benchId: ID }, null);
    const update = panelFocusKey({ kind: "update", benchId: ID }, null);
    expect(bench).not.toBeNull();
    expect(update).not.toBeNull();
    expect(bench).not.toBe(update);
  });

  it("another bench has another key", () => {
    expect(panelFocusKey({ kind: "bench", benchId: ID }, null)).not.toBe(panelFocusKey({ kind: "bench", benchId: "other" }, null));
  });

  it("the add sheet moves to the current location, and again to a typed address", () => {
    const add = { kind: "add", benchId: null } as const;
    const current = panelFocusKey(add, null);
    const searched = panelFocusKey(add, { kind: "search", point: [32.1, 34.8], address: "x" });
    expect(current).toBe("add:current");
    expect(searched).not.toBe(current);
  });

  it("never moves the map while the user places the pin on it", () => {
    const add = { kind: "add", benchId: null } as const;
    const pick = { kind: "map", point: [32.1, 34.8] } as const;
    expect(panelFocusKey(add, { ...pick, point: [32.1, 34.8] }, true)).toBeNull();
    expect(panelFocusKey(add, { ...pick, point: [32.1, 34.8] })).toBe("add:32.10000,34.80000"); // confirmed
  });
});
