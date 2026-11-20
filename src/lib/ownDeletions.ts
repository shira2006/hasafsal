/**
 * Benches that THIS browser deleted (taking one, "not here", or replacing it with an update).
 * Everyone, including us, gets a Realtime "deleted" event for them; the app uses this to tell
 * "I removed it" (no message) from "someone else took it" (an apology message).
 * A plain module-level set: it is about this browser session, not about any one screen.
 */
const ownDeletedIds = new Set<string>();

/** Call just before deleting a bench. */
export const markOwnDeletion = (benchId: string) => void ownDeletedIds.add(benchId);

/** The deletion failed after all: forget the mark. */
export const unmarkOwnDeletion = (benchId: string) => void ownDeletedIds.delete(benchId);

/** Call from the Realtime delete handler. True if we deleted that bench (and forgets it). */
export const consumeOwnDeletion = (benchId: string): boolean => ownDeletedIds.delete(benchId);
