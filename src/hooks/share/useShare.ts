import { MESSAGES } from "../../lib/messages";
import { shareLink, type ShareResult } from "../../lib/share";
import { useAsyncAction } from "../common/useAsyncAction";
import { toast } from "../../lib/toast";

/**
 * Share a link with the device share sheet (or copy it), with the matching toasts.
 * `share` resolves to the result, or null if sharing failed.
 */
export function useShare() {
  const { run: share, isRunning: isSharing } = useAsyncAction(async (url: string, text: string): Promise<ShareResult | null> => {
    try {
      const result = await shareLink(url, text);
      if (result === "copied") toast.success(MESSAGES.linkCopied);
      return result;
    } catch {
      toast.error(MESSAGES.shareFailed);
      return null;
    }
  });

  return { share, isSharing };
}
