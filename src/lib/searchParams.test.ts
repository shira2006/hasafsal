import { describe, expect, it } from "vitest";
import { mergeSearch } from "./searchParams";

describe("mergeSearch", () => {
  it("adds a parameter, with plain commas", () => {
    expect(mergeSearch("", { at: "1,2,3" })).toBe("at=1,2,3");
  });

  it("keeps the others and replaces the changed one (written last)", () => {
    expect(mergeSearch("?x=1&at=1,2,3&y=2", { at: "4,5,6" })).toBe("x=1&y=2&at=4,5,6");
  });

  it("null removes a parameter", () => {
    expect(mergeSearch("?pin=1,2&at=3,4,5", { pin: null })).toBe("at=3,4,5");
    expect(mergeSearch("?pin=1,2", { pin: null })).toBe("");
  });

  it("escapes text safely (an address in Hebrew, or with & in it)", () => {
    const search = mergeSearch("", { addr: "דיזנגוף 50 & ים" });
    expect(new URLSearchParams(search).get("addr")).toBe("דיזנגוף 50 & ים");
  });
});
