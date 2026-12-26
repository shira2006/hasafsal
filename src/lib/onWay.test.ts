import { beforeEach, describe, expect, it } from "vitest";
import { isOnWay, rememberOnWay } from "./onWay";

describe("onWay", () => {
  beforeEach(() => localStorage.clear());

  it("remembers the benches this browser is on its way to", () => {
    rememberOnWay("a");
    expect(isOnWay("a")).toBe(true);
    expect(isOnWay("b")).toBe(false);
  });

  it("survives a broken value", () => {
    localStorage.setItem("hasafsal-on-way", "{oops");
    expect(isOnWay("a")).toBe(false);
  });
});
