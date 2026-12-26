import { describe, expect, it } from "vitest";
import { fieldLimits, formText, joinDescription, noticeText, splitDescription } from "./noticeText";

describe("noticeText", () => {
  it("the first line is the headline, the rest is the small print", () => {
    expect(splitDescription("ספה\nנקייה\nליד המכולת")).toEqual({ title: "ספה", details: "נקייה\nליד המכולת" });
  });

  it("a long old text is cut at its first comma or sentence", () => {
    const text = "כיסא עץ ישן, קצת מתנדנד אבל אפשר לתקן אותו בקלות עם בורג אחד או שניים";
    expect(splitDescription(text)).toEqual({ title: "כיסא עץ ישן", details: "קצת מתנדנד אבל אפשר לתקן אותו בקלות עם בורג אחד או שניים" });
  });

  it("with nowhere to cut, the whole text is kept below the headline", () => {
    const text = "מילה ".repeat(20).trim();
    const { title, details } = splitDescription(text);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title.endsWith("…")).toBe(true);
    expect(details).toBe(text);
  });

  it("what the form saves comes back the same", () => {
    const text = { title: "ארגז ספרים", details: "פרוזה, קצת שירה" };
    expect(splitDescription(joinDescription(text))).toEqual(text);
    expect(joinDescription({ title: " ", details: "" })).toBe("");
  });

  it("editing an old long text starts from the same text, and never grows past what the database takes", () => {
    const text = "מילה ".repeat(100).trim();
    expect(joinDescription(formText(text))).toBe(text);
    expect(fieldLimits(formText(text)).title).toBe(0);
    expect(fieldLimits({ title: "ספה", details: "" })).toEqual({ title: 60, details: 496 });
  });

  it("a photo without words still has a headline, and an old location note is shown", () => {
    expect(noticeText({ description: null, location_note: "ליד השער" })).toEqual({ title: "בואו לראות", details: "ליד השער" });
  });
});
