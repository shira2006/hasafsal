import { useCallback, useState } from "react";
import { useLatestRef } from "./useLatestRef";

/**
 * Wraps an async action and tells you whether it is running, so a button can show a loader and ignore double taps.
 * `run` is stable (it always calls the latest `action`); errors still propagate to the caller after `isRunning` resets.
 *
 *   const { run: save, isRunning: isSaving } = useAsyncAction(async () => { await saveThing(); });
 */
export function useAsyncAction<Args extends unknown[], Result>(action: (...args: Args) => Promise<Result> | Result) {
  const [isRunning, setIsRunning] = useState(false);
  const actionRef = useLatestRef(action);

  const run = useCallback(
    async (...args: Args): Promise<Result> => {
      setIsRunning(true);
      try {
        return await actionRef.current(...args);
      } finally {
        setIsRunning(false);
      }
    },
    [actionRef]
  );

  return { run, isRunning };
}
