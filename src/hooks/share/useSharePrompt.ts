import { useCallback, useState } from "react";

/** What the "share this bench" dialog shows: which bench, and the thank-you title. */
export interface SharePrompt {
  benchId: string;
  message: string;
}

/**
 * The "want to share your bench?" dialog that appears after publishing or updating.
 * `offerShare` opens it, `dismiss` closes it. It is a dialog over whatever screen is open, not a screen of its own,
 * which is why it is separate from the panels.
 */
export function useSharePrompt() {
  const [prompt, setPrompt] = useState<SharePrompt | null>(null);

  const offerShare = useCallback((benchId: string, message: string) => setPrompt({ benchId, message }), []);
  const dismiss = useCallback(() => setPrompt(null), []);

  return { prompt, offerShare, dismiss };
}
