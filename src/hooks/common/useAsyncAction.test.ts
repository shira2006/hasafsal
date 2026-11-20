import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useAsyncAction } from "./useAsyncAction";

/** A promise we resolve or reject by hand, to check the state while the action is "in flight". */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("useAsyncAction", () => {
  it("is running only while the action is pending, and returns its result", async () => {
    const pending = deferred<string>();
    const { result } = renderHook(() => useAsyncAction(() => pending.promise));
    expect(result.current.isRunning).toBe(false);

    let returned: Promise<string> | undefined;
    act(() => {
      returned = result.current.run();
    });
    expect(result.current.isRunning).toBe(true);

    await act(async () => {
      pending.resolve("done");
      await returned;
    });
    expect(result.current.isRunning).toBe(false);
    expect(await returned).toBe("done");
  });

  it("stops running and still throws when the action fails", async () => {
    const { result } = renderHook(() =>
      useAsyncAction(async () => {
        throw new Error("boom");
      })
    );

    await act(async () => {
      await expect(result.current.run()).rejects.toThrow("boom");
    });
    expect(result.current.isRunning).toBe(false);
  });

  it("passes arguments through and keeps `run` stable while always calling the latest action", async () => {
    const calls: string[] = [];
    const { result, rerender } = renderHook(({ prefix }) => useAsyncAction(async (name: string) => calls.push(`${prefix}${name}`)), {
      initialProps: { prefix: "a-" },
    });
    const firstRun = result.current.run;

    rerender({ prefix: "b-" });
    expect(result.current.run).toBe(firstRun);

    await act(async () => {
      await result.current.run("x");
    });
    expect(calls).toEqual(["b-x"]);
  });
});
