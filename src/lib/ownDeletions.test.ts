import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isOwnDeletion, markOwnDeletion, unmarkOwnDeletion } from "./ownDeletions";

describe("ownDeletions", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("remembers a deletion we made, and everyone who asks sees it", () => {
    markOwnDeletion("a");
    expect(isOwnDeletion("a")).toBe(true);
    expect(isOwnDeletion("a")).toBe(true);
  });

  it("does not claim deletions we did not make", () => {
    expect(isOwnDeletion("someone-elses")).toBe(false);
  });

  it("forgets a mark when the deletion failed after all", () => {
    markOwnDeletion("b");
    unmarkOwnDeletion("b");
    expect(isOwnDeletion("b")).toBe(false);
  });

  it("forgets a mark by itself after a while, so it never piles up", () => {
    markOwnDeletion("c");
    vi.advanceTimersByTime(16_000);
    expect(isOwnDeletion("c")).toBe(false);
  });
});
