import { describe, expect, it } from "vitest";
import { formatNoticeAge, formatTimeAgo } from "./timeAgo";

const now = Date.parse("2026-12-26T12:00:00Z");
const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

describe("timeAgo", () => {
  it.each([
    [0, "עכשיו"],
    [-3, "עכשיו"],
    [1, "לפני דקה"],
    [59, "לפני 59 דקות"],
    [60, "לפני שעה"],
    [150, "לפני שעתיים"],
    [299, "לפני 4 שעות"],
    [60 * 25, "לפני יום"],
  ])("%s minutes", (minutes, text) => expect(formatTimeAgo(ago(minutes), now)).toBe(text));

  it("says whether it is a post or an update", () => {
    expect(formatNoticeAge({ created_at: ago(5), is_update: false }, now)).toBe("פורסם לפני 5 דקות");
    expect(formatNoticeAge({ created_at: ago(5), is_update: true }, now)).toBe("עודכן לפני 5 דקות");
  });
});
