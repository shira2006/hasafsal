import { describe, expect, it } from "vitest";
import { formatExpiry, isExpired } from "./expiry";

// Local-time dates (no "Z"), so the test does not depend on the machine's time zone
const at = (iso: string) => new Date(iso).toISOString();
const NOW = new Date("2026-11-20T18:00:00"); // a Friday evening

describe("formatExpiry", () => {
  it("same day: today at the time", () => {
    expect(formatExpiry(at("2026-11-20T23:00:00"), NOW)).toBe("היום ב-23:00");
  });

  it("next day: tomorrow", () => {
    expect(formatExpiry(at("2026-11-21T02:00:00"), NOW)).toBe("מחר ב-02:00");
  });

  it("later: the weekday (Sunday, after the Saturday pause)", () => {
    expect(formatExpiry(at("2026-11-22T03:00:00"), NOW)).toBe("ביום ראשון ב-03:00");
  });
});

describe("isExpired", () => {
  const now = NOW.getTime();

  it("is true from the expiry time on, false before it", () => {
    expect(isExpired({ expires_at: at("2026-11-20T17:59:00") }, now)).toBe(true);
    expect(isExpired({ expires_at: at("2026-11-20T18:00:00") }, now)).toBe(true);
    expect(isExpired({ expires_at: at("2026-11-20T18:01:00") }, now)).toBe(false);
  });

  it("a bench without an expiry time never expires", () => {
    expect(isExpired({ expires_at: null }, now)).toBe(false);
  });
});
