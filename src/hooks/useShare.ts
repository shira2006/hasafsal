import { useCallback, useState } from "react";
import { MESSAGES } from "../lib/messages";
import { shareLink, type ShareResult } from "../lib/share";
import { useToasts } from "./useToasts";

/**
 * Share a link with the device share sheet (or copy it), with the matching toasts.
 * Returns the result, or null if sharing failed.
 */
export function useShare() {
  const toast = useToasts();
  const [isSharing, setIsSharing] = useState(false);

  const share = useCallback(
    async (url: string, text: string): Promise<ShareResult | null> => {
      setIsSharing(true);
      try {
        const result = await shareLink(url, text);
        if (result === "copied") toast.success(MESSAGES.linkCopied);
        return result;
      } catch {
        toast.error(MESSAGES.shareFailed);
        return null;
      } finally {
        setIsSharing(false);
      }
    },
    [toast]
  );

  return { share, isSharing };
}
