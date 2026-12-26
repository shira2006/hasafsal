import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { friendlyError } from "./errors";

describe("friendlyError", () => {
  beforeEach(() => {
    // friendlyError logs the original error for developers: keep the test output clean
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("never shows raw technical text: falls back to the given Hebrew message", () => {
    expect(friendlyError(new Error("duplicate key value violates unique constraint"), "נסו שוב")).toBe("נסו שוב");
  });

  it("explains network failures", () => {
    expect(friendlyError(new TypeError("Failed to fetch"), "נסו שוב")).toBe("לא הצלחנו להתחבר. בדקו את החיבור ונסו שוב");
  });

  it("shows an error that is already a friendly Hebrew message", () => {
    expect(friendlyError(new Error("לא ניתן לקרוא את התמונה"), "נסו שוב")).toBe("לא ניתן לקרוא את התמונה");
  });

  it("does not show a Hebrew message that carries a status code", () => {
    expect(friendlyError(new Error("חיפוש כתובת נכשל (500)"), "נסו שוב")).toBe("נסו שוב");
  });
});

describe("friendlyError: answers of the database functions", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("a rate limit is explained", () => {
    expect(friendlyError({ message: "rate_limited", code: "P0001" }, "נסו שוב")).toBe("יותר מדי פעולות ברצף. נסו שוב עוד קצת");
  });

  it("a bench that is already gone is explained", () => {
    expect(friendlyError({ message: "bench_gone", code: "P0001" }, "נסו שוב")).toBe("הספסל כבר לא כאן");
  });
});
