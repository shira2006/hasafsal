import { describe, expect, it } from "vitest";
import palette from "../theme/palette.json";
import { CATEGORIES, mainCategory, suggestCategories } from "./categories";

describe("categories", () => {
  it("every category has a color in the palette", () => {
    for (const { id } of CATEGORIES) expect(palette).toHaveProperty(id);
  });

  it("guesses from the words, in the order they were written", () => {
    expect(suggestCategories("ארגז ספרים ומנורה")).toEqual(["books", "home"]);
    expect(suggestCategories("והספה הירוקה")).toEqual(["furniture"]);
    expect(suggestCategories("שני עציצים")).toEqual(["plants"]);
  });

  it("does not match a word hiding inside another word", () => {
    expect(suggestCategories("אוספרים")).toEqual([]);
    expect(suggestCategories("")).toEqual([]);
  });

  it("suggests three at most", () => {
    expect(suggestCategories("ספה, ספרים, מנורה, חולצות")).toHaveLength(3);
  });

  it("a bench without categories counts as other", () => {
    expect(mainCategory({ categories: [] })).toBe("other");
    expect(mainCategory({ categories: ["books", "home"] })).toBe("books");
  });
});
