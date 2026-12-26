import { describe, expect, it } from "vitest";
import { masonry } from "./useMasonry";

describe("masonry", () => {
  it("puts each notice in the shortest column, starting from the first", () => {
    expect(masonry([100, 50, 30, 10], 2, 10)).toEqual([
      { column: 0, top: 0 },
      { column: 1, top: 0 },
      { column: 1, top: 60 },
      { column: 1, top: 100 },
    ]);
  });
});
