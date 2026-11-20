/**
 * Benches that THIS browser deleted (taking one, "not here", or replacing it with an update).
 * When a bench disappears, the screen that was showing it leaves; this is how it tells "I removed it" (no message)
 * from "someone else took it" (an apology message).
 * A plain module-level map: it is about this browser session, not about any one screen. A mark forgets itself
 * after a few seconds, which is far longer than the delete takes to come back.
 */
const OWN_DELETION_MEMORY_MS = 15_000;
const ownDeletions = new Map<string, ReturnType<typeof setTimeout>>();

/** Call just before deleting a bench. */
export function markOwnDeletion(benchId: string) {
  clearTimeout(ownDeletions.get(benchId));
  ownDeletions.set(
    benchId,
    setTimeout(() => ownDeletions.delete(benchId), OWN_DELETION_MEMORY_MS)
  );
}

/** The deletion failed after all: forget the mark. */
export function unmarkOwnDeletion(benchId: string) {
  clearTimeout(ownDeletions.get(benchId));
  ownDeletions.delete(benchId);
}

/** Did this browser delete that bench just now? */
export const isOwnDeletion = (benchId: string): boolean => ownDeletions.has(benchId);
