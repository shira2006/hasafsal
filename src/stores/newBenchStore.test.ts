import { beforeEach, describe, expect, it } from "vitest";
import { useNewBenchStore } from "./newBenchStore";

const store = () => useNewBenchStore.getState();

describe("newBenchStore", () => {
  beforeEach(() => store().reset());

  it("starts with no pick (current location) and not placing", () => {
    expect(store().pick).toBeNull();
    expect(store().isPlacing).toBe(false);
  });

  it("remembers where the pick came from", () => {
    store().pickOnMap([1, 2]);
    expect(store().pick).toEqual({ kind: "map", point: [1, 2] });

    store().pickSearchResult([3, 4], "הרצל 1");
    expect(store().pick).toEqual({ kind: "search", point: [3, 4], address: "הרצל 1" });
  });

  it("clearPick goes back to current location", () => {
    store().pickOnMap([1, 2]);
    store().clearPick();
    expect(store().pick).toBeNull();
  });

  it("reset forgets the pick and placing mode", () => {
    store().pickOnMap([1, 2]);
    store().setPlacing(true);
    store().reset();
    expect(store().pick).toBeNull();
    expect(store().isPlacing).toBe(false);
  });
});
