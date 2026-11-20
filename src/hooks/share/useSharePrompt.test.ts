import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSharePrompt } from "./useSharePrompt";

describe("useSharePrompt", () => {
  it("starts closed", () => {
    const { result } = renderHook(() => useSharePrompt());
    expect(result.current.prompt).toBeNull();
  });

  it("offerShare opens it with the bench and message, dismiss closes it", () => {
    const { result } = renderHook(() => useSharePrompt());

    act(() => result.current.offerShare("bench-1", "תודה!"));
    expect(result.current.prompt).toEqual({ benchId: "bench-1", message: "תודה!" });

    act(() => result.current.dismiss());
    expect(result.current.prompt).toBeNull();
  });

  it("offerShare and dismiss are stable, so they are safe in dependency arrays", () => {
    const { result, rerender } = renderHook(() => useSharePrompt());
    const { offerShare, dismiss } = result.current;
    rerender();
    expect(result.current.offerShare).toBe(offerShare);
    expect(result.current.dismiss).toBe(dismiss);
  });
});
