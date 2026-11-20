import { describe, expect, it } from "vitest";
import { consumeOwnDeletion, markOwnDeletion, unmarkOwnDeletion } from "./ownDeletions";

describe("ownDeletions", () => {
  it("remembers a deletion we made, once", () => {
    markOwnDeletion("a");
    expect(consumeOwnDeletion("a")).toBe(true);
    expect(consumeOwnDeletion("a")).toBe(false); // already consumed
  });

  it("does not claim deletions we did not make", () => {
    expect(consumeOwnDeletion("someone-elses")).toBe(false);
  });

  it("forgets a mark when the deletion failed after all", () => {
    markOwnDeletion("b");
    unmarkOwnDeletion("b");
    expect(consumeOwnDeletion("b")).toBe(false);
  });
});
