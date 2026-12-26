import { afterEach, describe, expect, it, vi } from "vitest";
import { matchPath } from "react-router";
import { ROUTE_PATTERNS } from "./routes";
import { benchLink, buildBenchShareText, shareLink } from "./share";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("benchLink", () => {
  it("is a hash link to the bench's route", () => {
    expect(benchLink(ID)).toBe(`${location.origin}/#/b/${ID}`);
  });

  it("opens the bench again: the app reads it back as that bench", () => {
    const hashPath = benchLink(ID).split("#")[1];
    expect(matchPath(`/${ROUTE_PATTERNS.bench}`, hashPath)?.params.benchId).toBe(ID);
  });
});

describe("buildBenchShareText", () => {
  it("says what and where, in words", () => {
    const text = buildBenchShareText({ description: "  שולחן ושתי כיסאות  ", address: "ארלוזורוב 5, תל אביב" });
    expect(text.split("\n")).toEqual([
      "יש משהו למסירה ברחוב, בחינם:",
      "שולחן ושתי כיסאות",
      "כתובת: ארלוזורוב 5, תל אביב",
      "תמונה ומיקום מדויק בקישור (כדאי להזדרז, לפני שמפנים):",
    ]);
  });

  it("leaves out what is missing (a bench may have only a photo, or no found address)", () => {
    expect(buildBenchShareText({ description: null, address: null }).split("\n")).toEqual([
      "יש משהו למסירה ברחוב, בחינם:",
      "תמונה ומיקום מדויק בקישור (כדאי להזדרז, לפני שמפנים):",
    ]);
  });
});

describe("shareLink", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "share");
    vi.restoreAllMocks();
  });

  it("without a share sheet (desktop), copies the message AND the link together", async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

    const result = await shareLink("https://example.test/#/b/1", "יש משהו למסירה");
    expect(result).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("יש משהו למסירה\nhttps://example.test/#/b/1");
  });

  it("uses the device share sheet when there is one", async () => {
    const share = vi.fn(async () => {});
    Object.defineProperty(navigator, "share", { configurable: true, value: share });

    expect(await shareLink("https://example.test/#/b/1", "text")).toBe("shared");
    expect(share).toHaveBeenCalledWith({ title: "הספסל", text: "text", url: "https://example.test/#/b/1" });
  });

  it("reports 'cancelled' when the user closes the share sheet", async () => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async () => {
        throw new DOMException("closed", "AbortError");
      },
    });

    expect(await shareLink("https://example.test/#/b/1", "text")).toBe("cancelled");
  });
});
